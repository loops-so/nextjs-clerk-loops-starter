import { strict as assert } from "node:assert";
import { createHmac, randomBytes } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/webhooks/clerk/route";
import { db } from "@/db";
import { firstProject, saveProject } from "./onboarding";

const secret = randomBytes(32);
const pg = new PGlite();
const server = new PGLiteSocketServer({ db: pg, host: "127.0.0.1", port: 0 });
const calls: { path: string; key: string | null; body: Record<string, string> }[] = [];
const failures: number[] = [];
const originalFetch = globalThis.fetch;

before(async () => {
  await pg.waitReady;
  await server.start();
  process.env.DATABASE_URL = `postgres://postgres@${server.getServerConn()}/postgres`;
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "local-test";
  process.env.CLERK_SECRET_KEY = "local-test";
  process.env.LOOPS_API_KEY = "local-test";
  process.env.CLERK_WEBHOOK_SIGNING_SECRET = "whsec_" + secret.toString("base64");
  await migrate(db(), { migrationsFolder: "drizzle" });
  globalThis.fetch = async (url, init) => {
    const path = new URL(String(url)).pathname;
    const key = new Headers(init?.headers).get("Idempotency-Key");
    calls.push({ path, key, body: JSON.parse(String(init?.body)) });
    const status = failures.shift();
    if (status) return Response.json({ success: false }, { status });
    return Response.json({ success: true, id: "contact" });
  };
});

beforeEach(() => {
  calls.length = 0;
  failures.length = 0;
});

after(async () => {
  globalThis.fetch = originalFetch;
  await db().$client.end();
  await server.stop();
  await pg.close();
});

function signup(id: string, status = "verified", type = "user.created") {
  const body = JSON.stringify({
    type,
    data: {
      id,
      primary_email_address_id: "primary",
      email_addresses: [
        { id: "other", email_address: "wrong@example.com", verification: { status: "verified" } },
        { id: "primary", email_address: "user@example.com", verification: { status } },
      ],
    },
  });
  const time = Math.floor(Date.now() / 1000).toString();
  const signature = createHmac("sha256", secret)
    .update(["msg", time, body].join("."))
    .digest("base64");
  return new NextRequest("http://localhost/api/webhooks/clerk", {
    method: "POST",
    body,
    headers: { "svix-id": "msg", "svix-timestamp": time, "svix-signature": "v1," + signature },
  });
}

test("a partially configured preview never sends signup events", async () => {
  const key = process.env.CLERK_SECRET_KEY!;
  delete process.env.CLERK_SECRET_KEY;
  try {
    assert.equal((await POST(signup("preview"))).status, 503);
    assert.equal(calls.length, 0);
  } finally {
    process.env.CLERK_SECRET_KEY = key;
  }
});

test("rejects an invalid signature and ignores irrelevant or unverified signups", async () => {
  const invalid = signup("bad");
  invalid.headers.set("svix-signature", "v1,invalid");
  assert.equal((await POST(invalid)).status, 400);
  assert.equal((await POST(signup("ignored", "verified", "user.updated"))).status, 204);
  assert.equal((await POST(signup("unverified", "unverified"))).status, 204);
  assert.equal(calls.length, 0);
});

test("uses the verified primary email and suppresses a replay", async () => {
  assert.equal((await POST(signup("new"))).status, 204);
  assert.equal((await POST(signup("new"))).status, 204);
  assert.deepEqual(calls, [
    {
      path: "/api/v1/events/send",
      key: "signup:new",
      body: { email: "user@example.com", userId: "new", eventName: "userSignedUp" },
    },
  ]);
});

test("an unconfirmed event or conflict leaves the same signup available for retry", async () => {
  for (const status of [503, 409, 200]) {
    failures.push(status);
    assert.equal((await POST(signup("retry"))).status, 503);
  }
  assert.equal((await POST(signup("retry"))).status, 204);
  assert.equal((await POST(signup("retry"))).status, 204);
  assert.equal(calls.length, 4);
  assert.equal(calls[0].key, "signup:retry");
  for (const call of calls) assert.deepEqual(call, calls[0]);
});

test("sync retry preserves the original project, timestamp and user", async () => {
  const contact = { email: "person@example.com", userId: "active" };
  failures.push(503, 200);
  const saved = await saveProject(contact, "Launch");
  assert.equal(saved?.synced, false);
  assert.deepEqual(await saveProject(contact, null), saved);
  const repaired = await saveProject(contact, null);
  assert.equal(repaired?.synced, true);
  assert.deepEqual(calls[1].body, {
    ...contact,
    onboardingCompletedAt: saved.createdAt.toISOString(),
  });
  for (const call of calls) assert.deepEqual(call, calls[0]);
  assert.deepEqual(await saveProject(contact, "Replacement"), repaired);
  assert.equal(repaired.name, "Launch");
  assert.equal(await firstProject("inactive"), undefined);
  assert.equal(calls.length, 3);
});

test("a delayed signup does not clear an existing completion date", async () => {
  const contact = { email: "user@example.com", userId: "fast" };
  const project = await saveProject(contact, "First");
  assert.equal(project?.synced, true);
  assert.equal((await POST(signup("fast"))).status, 204);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1].body, { ...contact, eventName: "userSignedUp" });
});

test("a retry without a saved project cannot create one or update Loops", async () => {
  const contact = { email: "absent@example.com", userId: "absent" };
  assert.equal(await saveProject(contact, null), undefined);
  assert.equal(calls.length, 0);
});

test("concurrent submissions use the same first project and timestamp", async () => {
  const contact = { email: "double@example.com", userId: "double" };
  const [a, b] = await Promise.all([saveProject(contact, "A"), saveProject(contact, "B")]);
  assert.equal(a?.synced, true);
  assert.deepEqual(a, b);
  for (const call of calls)
    assert.equal(call.body.onboardingCompletedAt, a.createdAt.toISOString());
});

test("parallel webhook deliveries reuse a single idempotency key", async () => {
  const requests = [signup("parallel"), signup("parallel")];
  const responses = await Promise.all(requests.map((request) => POST(request)));
  assert.deepEqual(
    responses.map((response) => response.status),
    [204, 204],
  );
  assert.deepEqual([...new Set(calls.map((call) => call.key))], ["signup:parallel"]);
  const beforeReplay = calls.length;
  assert.equal((await POST(signup("parallel"))).status, 204);
  assert.equal(calls.length, beforeReplay);
});

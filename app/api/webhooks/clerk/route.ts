import type { NextRequest } from "next/server";

import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { APIError } from "loops";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { welcomes } from "@/db/schema";
import { loops } from "@/lib/loops";

export async function POST(request: NextRequest) {
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET) {
    return new Response("Webhook signing is not configured", { status: 503 });
  }
  let event;
  try {
    event = await verifyWebhook(request);
  } catch {
    return new Response("Invalid webhook", { status: 400 });
  }
  if (event.type !== "user.created") return new Response(null, { status: 204 });
  const { id: userId, email_addresses, primary_email_address_id } = event.data;
  const primary = email_addresses.find((address) => address.id === primary_email_address_id);
  if (!primary || primary.verification?.status !== "verified") {
    return new Response(null, { status: 204 });
  }

  const [sent] = await db.select().from(welcomes).where(eq(welcomes.userId, userId));
  if (!sent) {
    const client = loops();
    const email = primary.email_address;
    await client.updateContact({ email, userId });
    try {
      await client.sendEvent({
        email, userId, eventName: "userSignedUp",
        headers: { "Idempotency-Key": `signup:${userId}` },
      });
    } catch (error) {
      if (!(error instanceof APIError && error.statusCode === 409)) throw error;
    }
    await db.insert(welcomes).values({ userId }).onConflictDoNothing();
  }
  return new Response(null, { status: 204 });
}

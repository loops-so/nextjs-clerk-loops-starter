import "server-only";
import { eq } from "drizzle-orm";
import { APIError, LoopsClient } from "loops";
import { db } from "@/db";
import { projects, welcomes } from "@/db/schema";

type Contact = { email: string; userId: string };

function loops() {
  const apiKey = process.env.LOOPS_API_KEY;
  if (!apiKey) throw new Error("Configure LOOPS_API_KEY on the server.");
  return new LoopsClient(apiKey);
}

export async function welcome(contact: Contact) {
  const { userId } = contact;
  const receipt = await db().query.welcomes.findFirst({ where: eq(welcomes.userId, userId) });
  if (receipt) return;

  const result = await loops().sendEvent({
    ...contact,
    eventName: "userSignedUp",
    headers: { "Idempotency-Key": `signup:${userId}` },
  });
  if (!result.success) throw new Error("Signup event was not accepted.");
  await db().insert(welcomes).values({ userId }).onConflictDoNothing();
}

export function firstProject(userId: string) {
  return db().query.projects.findFirst({ where: eq(projects.userId, userId) });
}

export async function saveProject(contact: Contact, name: string | null) {
  const { userId } = contact;
  const [created] =
    name === null
      ? []
      : await db().insert(projects).values({ userId, name }).onConflictDoNothing().returning();
  const project = created ?? (await firstProject(userId));
  if (!project || project.synced) return project;

  try {
    const result = await loops().updateContact({
      ...contact,
      properties: { onboardingCompletedAt: project.createdAt.toISOString() },
    });
    if (!result.success) throw new Error("Project update was not accepted.");
    const [synced] = await db()
      .update(projects)
      .set({ synced: true })
      .where(eq(projects.userId, userId))
      .returning();
    return synced;
  } catch (error) {
    console.error(
      "Project sync failed",
      error instanceof APIError ? error.statusCode : "unconfirmed",
    );
    return project;
  }
}

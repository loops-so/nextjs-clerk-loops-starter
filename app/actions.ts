"use server";

import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { loops } from "@/lib/loops";

export async function createProject(formData: FormData) {
  const user = await currentUser();
  const address = user?.primaryEmailAddress;
  if (!user || !address || address.verification?.status !== "verified") {
    throw new Error("Verify your primary email before creating a project.");
  }
  const userId = user.id;
  const name = String(formData.get("name") ?? "").trim();
  if (name.length) {
    if (name.length > 100) throw new Error("Use 100 characters or fewer.");
    await db.insert(projects).values({ userId, name }).onConflictDoNothing();
  }
  const [project] = await db.select().from(projects).where(eq(projects.userId, userId));
  if (!project) throw new Error("Enter a project name.");
  if (!project.synced) {
    await loops().updateContact({
      email: address.emailAddress, userId,
      properties: { onboardingCompletedAt: project.createdAt.toISOString() },
    });
    await db.update(projects).set({ synced: true }).where(eq(projects.userId, userId));
  }
  revalidatePath("/dashboard");
}

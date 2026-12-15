"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { saveProject } from "@/lib/onboarding";

export async function createProject(_previous: string, formData: FormData) {
  const user = await currentUser();
  const address = user?.primaryEmailAddress;
  if (!user || !address || address.verification?.status !== "verified") {
    return "Verify your primary email before creating a project.";
  }
  const input = formData.get("name");
  const name = typeof input === "string" ? input.trim() : null;
  if (name !== null && (!name || name.length > 100)) {
    return "Enter a project name between 1 and 100 characters.";
  }
  try {
    const project = await saveProject({ userId: user.id, email: address.emailAddress }, name);
    if (!project) return "Enter a project name.";
    revalidatePath("/dashboard");
    return project.synced ? "" : "We couldn't update Loops. Try syncing again.";
  } catch {
    return "We couldn’t confirm your project was saved. Please try again.";
  }
}

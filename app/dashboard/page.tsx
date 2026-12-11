import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { createProject } from "../actions";

export default async function Dashboard() {
  const { userId } = await auth.protect();
  const [project] = await db.select().from(projects).where(eq(projects.userId, userId));
  return (
    <main>
      <h1>{project ? project.name : "Create your first project"}</h1>
      {project ? (
        project.synced ? <p>Your project is ready. Your onboarding reminders have stopped.</p> :
        <form action={createProject}><p>Your project is saved. Finish syncing your onboarding status.</p><button type="submit">Retry sync</button></form>
      ) : (
        <form action={createProject}>
          <label htmlFor="name">Project name</label>
          <input id="name" name="name" required maxLength={100} />
          <button type="submit">Create project</button>
        </form>
      )}
    </main>
  );
}

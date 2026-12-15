import { auth } from "@clerk/nextjs/server";
import { firstProject } from "@/lib/onboarding";
import { ProjectForm } from "./project-form";

export default async function Dashboard() {
  const { userId } = await auth.protect();
  const project = await firstProject(userId);
  return (
    <main className="workspace">
      <div className="eyebrow">
        <i /> Your workspace
      </div>
      <h1>{project?.name ?? "Create your first project."}</h1>
      <p>
        {!project
          ? "Once you create a project, we’ll skip any upcoming onboarding reminder."
          : project.synced
            ? "Your project is ready. Your onboarding is complete."
            : "Your project is saved. Sync it with Loops to stop the reminder."}
      </p>
      {!project?.synced && <ProjectForm key={project?.userId ?? "new"} retry={Boolean(project)} />}
    </main>
  );
}

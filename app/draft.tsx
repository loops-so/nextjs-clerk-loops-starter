"use client";

import { createContext, use, useState, type ReactNode } from "react";

export const actions = [
  {
    label: "Create a project",
    icon: "folder",
    message: "Create your first project, then add a task and give it a due date.",
    path: "/projects/new",
  },
  {
    label: "Invite teammates",
    icon: "invite",
    message: "Invite your teammates to share files and assign tasks together.",
    path: "/team/invite",
  },
  {
    label: "Import tasks",
    icon: "upload",
    message: "Upload a CSV to bring over your tasks and keep their due dates.",
    path: "/tasks/import",
  },
] as const;

export const signoff = "The Project Desk team";
export const initial = { firstName: "Alex", workspace: "Northstar", step: 0 };

function useBuilderState() {
  const [details, setDetails] = useState(initial);
  const [code, setCode] = useState(false);
  return { details, setDetails, code, setCode };
}

const Draft = createContext<ReturnType<typeof useBuilderState> | null>(null);

export function DraftProvider({ children }: { children: ReactNode }) {
  const state = useBuilderState();
  return <Draft value={state}>{children}</Draft>;
}

export function useDraft() {
  const state = use(Draft);
  if (!state) throw new Error("Missing DraftProvider");
  const { details } = state;
  const step = actions[details.step];
  const recipient = details.firstName.trim();
  const workspace = details.workspace.trim();
  const title = workspace || "Project Desk";
  return {
    ...state,
    title,
    recipient,
    data: {
      subject: "Welcome to " + title,
      firstName: recipient || "there",
      workspace: workspace || "Your workspace",
      nextStep: step.message,
      buttonLabel: step.label,
      buttonUrl: "https://example.com" + step.path,
    },
  };
}

export function loopsExample(variables: Record<string, string>) {
  const entries = Object.entries(variables)
    .map(([name, value]) => `    ${name}: ${JSON.stringify(value)},`)
    .join("\n");
  return `import { LoopsClient } from "loops";

const loops = new LoopsClient(process.env.LOOPS_API_KEY!);

await loops.sendTransactionalEmail({
  transactionalId: process.env.WELCOME_EMAIL_ID!,
  email: "new-user@example.com",
  addToAudience: false,
  dataVariables: {
${entries}
  },
});`;
}

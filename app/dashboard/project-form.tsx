"use client";

import { useActionState } from "react";
import { createProject } from "../actions";

export function ProjectForm({ retry }: { retry: boolean }) {
  const [error, submit, pending] = useActionState(createProject, "");
  return (
    <form action={submit}>
      {!retry && (
        <>
          <label htmlFor="name">Project name</label>
          <input
            id="name"
            name="name"
            required
            pattern=".*\S.*"
            maxLength={100}
            placeholder="e.g. Summer launch"
            readOnly={pending}
          />
        </>
      )}
      {error && <small role="alert">{error}</small>}
      <button className="primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : retry ? "Retry sync" : "Create project"}
      </button>
    </form>
  );
}

"use client";

export default function WorkspaceError({ retry }: { retry: () => void }) {
  return (
    <main className="workspace">
      <h1>Workspace unavailable</h1>
      <p>We couldn’t load your project. Try again in a moment.</p>
      <button className="primary" onClick={retry}>
        Try again
      </button>
    </main>
  );
}

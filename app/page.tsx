import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Start your first project</h1>
      <p>Create an account to get a welcome email. If you still need to create your first project in three days, we’ll send a reminder.</p>
      <Link className="button" href="/dashboard">Open my workspace</Link>
    </main>
  );
}

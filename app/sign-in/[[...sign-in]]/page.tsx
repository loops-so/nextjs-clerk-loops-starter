import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <main className="account">
      <SignIn />
    </main>
  );
}

import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <main className="account">
      <SignUp />
    </main>
  );
}

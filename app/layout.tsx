import type { ReactNode } from "react";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { isConfigured } from "@/lib/config";
import "@fontsource-variable/geist";
import "@fontsource-variable/newsreader";
import { ClerkProvider, UserButton } from "./clerk";
import { DraftProvider } from "./draft";
import { Header } from "./header";
import "./globals.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Project Desk | Onboarding emails with Loops",
  description: "Build a personalized welcome email and see the Loops code behind it.",
};

async function AccountLinks() {
  const { userId } = await auth();
  return userId ? (
    <>
      <Link href="/dashboard">Workspace</Link>
      <UserButton />
    </>
  ) : (
    <>
      <Link href="/sign-in">Sign in</Link>
      <Link className="signup" href="/sign-up">
        Sign up
      </Link>
    </>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const connected = isConfigured();
  const content = (
    <div className="shell">
      <Header>{connected && <AccountLinks />}</Header>
      <DraftProvider>{children}</DraftProvider>
      <footer>
        <span>Built with</span>
        <a href="https://nextjs.org/">Next.js</a>
        <span aria-hidden="true">/</span>
        {connected && (
          <>
            <a href="https://clerk.com/">Clerk</a>
            <span aria-hidden="true">/</span>
          </>
        )}
        <a href="https://loops.so/">Loops</a>
      </footer>
    </div>
  );
  return (
    <html lang="en">
      <body>
        {connected ? (
          <ClerkProvider
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            signUpFallbackRedirectUrl="/dashboard"
            signInFallbackRedirectUrl="/dashboard"
          >
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}

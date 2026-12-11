import type { ReactNode } from "react";
import Link from "next/link";
import { ClerkProvider, Show, UserButton } from "@clerk/nextjs";
import "./globals.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Project desk" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body>
      <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" signUpFallbackRedirectUrl="/dashboard" signInFallbackRedirectUrl="/dashboard">
        <header>
          <Link href="/">Project desk</Link>
          <nav><Show when="signed-out"><Link href="/sign-in">Sign in</Link></Show>
            <Show when="signed-in"><Link href="/dashboard">My project</Link><UserButton /></Show>
          </nav>
        </header>
        {children}
      </ClerkProvider>
    </body></html>
  );
}

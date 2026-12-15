"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, Logo } from "./icons";

export function Header({ children }: { children: ReactNode }) {
  const setup = usePathname() === "/setup";
  const brand = (
    <>
      <Logo size={25} />
      Project Desk
    </>
  );
  return (
    <header>
      {setup ? (
        <span className="brand">{brand}</span>
      ) : (
        <Link className="brand" href="/">
          {brand}
        </Link>
      )}
      <nav>
        {setup ? (
          <Link href="/">
            <Icon name="back" />
            Back to builder
          </Link>
        ) : (
          <Link href="/setup">
            <Icon name="book" />
            Setup guide
          </Link>
        )}
        {children}
      </nav>
    </header>
  );
}

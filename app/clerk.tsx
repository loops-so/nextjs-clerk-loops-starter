"use client";

import dynamic from "next/dynamic";

export const ClerkProvider = dynamic(() =>
  import("@clerk/nextjs").then((mod) => mod.ClerkProvider),
);
export const UserButton = dynamic(() => import("@clerk/nextjs").then((mod) => mod.UserButton));

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextMiddleware } from "next/server";
import { isConfigured } from "./lib/config";

const dashboard = createRouteMatcher(["/dashboard(.*)"]);
const withClerk = clerkMiddleware(
  async (auth, request) => {
    if (dashboard(request)) await auth.protect();
  },
  { signInUrl: "/sign-in" },
);

const proxy: NextMiddleware = (request, event) => {
  if (isConfigured()) return withClerk(request, event);
  if (dashboard(request) || request.nextUrl.pathname.startsWith("/sign-"))
    return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
};

export default proxy;

export const config = {
  matcher: "/((?!_next/|api/webhooks/clerk$|(?:icon|sunrise)\\.svg$|opengraph-image\\.png$).*)",
};

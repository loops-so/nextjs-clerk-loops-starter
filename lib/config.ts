import "server-only";

export function isConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY &&
    process.env.CLERK_WEBHOOK_SIGNING_SECRET &&
    process.env.DATABASE_URL &&
    process.env.LOOPS_API_KEY,
  );
}

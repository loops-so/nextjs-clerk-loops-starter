# Next.js, Clerk and Loops starter

A signed-in user creates their first project. Clerk verifies the account, Postgres records the first project, and Loops sends a welcome email and a three-day reminder to users who still need to activate.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Floops-so%2Fnextjs-clerk-loops-starter&env=NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,CLERK_SECRET_KEY,CLERK_WEBHOOK_SIGNING_SECRET,DATABASE_URL,LOOPS_API_KEY)

## Configure the application

Use Node.js 22 or later. Create a Postgres database and a Clerk application with verified email sign-up. Set the following variables in your local environment or Vercel project settings. Only the Clerk publishable key belongs in the browser.

| Variable | Where to get it |
| --- | --- |
| NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY | Clerk dashboard, API keys |
| CLERK_SECRET_KEY | Clerk dashboard, API keys |
| CLERK_WEBHOOK_SIGNING_SECRET | Signing secret for this app's Clerk webhook endpoint |
| DATABASE_URL | Postgres connection string |
| LOOPS_API_KEY | Loops workspace API key with contacts and events access |

Run `npm install`. With `DATABASE_URL` exported to the shell, run `npm run db:migrate` against the database used by the deployment. Then run `npm run dev`. Use `npm run build` to verify compilation. For Vercel, use the Next.js preset with the repository root as the project directory.

## Connect Clerk and Loops

1. Register the HTTPS URL of `/api/webhooks/clerk` in Clerk. Subscribe to `user.created` and copy the endpoint signing secret into the server environment. For local development, use an HTTPS tunnel to your dev server. Use this endpoint as the sole source of the signup event.
2. In Loops, verify your sending domain. Create a date contact property named `onboardingCompletedAt` and an event named `userSignedUp`.
3. Create a workflow triggered by `userSignedUp`. Add a welcome email, a three-day timer, then an audience filter where `onboardingCompletedAt` is empty. Set its scope to **All following nodes**. Add the reminder after that filter. Before selecting **Start**, configure the sender, unsubscribe link and audience eligibility according to your signup consent policy.
4. Sign up two test users in your own test environment. Create a first project for one of them. Confirm the date is set only for the activated user. Replaying a successful Clerk delivery should leave one welcome event. After the timer, only the inactive, eligible user should receive the reminder.

Clerk retries a failed webhook. The app records successful signup delivery by Clerk user ID and supplies the same Loops idempotency key for concurrent retries. If activation sync fails, the project stays saved. Reload the dashboard and select **Retry sync** to send its original creation time. Resolve a failed sync before the reminder comes due.

[Clerk integration](https://loops.so/docs/integrations/clerk) · [Next.js guide](https://loops.so/docs/guides/nextjs) · [Onboarding completion recipe](https://loops.so/docs/guides/onboarding-completion)

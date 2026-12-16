# Onboarding emails with Next.js, Clerk and Loops

Send a welcome email when someone signs up. Three days later, remind them only if they haven’t created a project.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Floops-so%2Fnextjs-clerk-loops-starter)

![Project Desk onboarding starter](app/opengraph-image.png)

## Add email to an existing app

For another Next.js project, see [a standalone email example](examples/email.md). It covers a receipt, a workflow that stops on completion and a campaign draft. You can read or copy the guide without installing this starter. It assumes a server-only module in Next.js. If your project lacks the marker package, install `server-only` along with `loops`. Keep each app's credentials and template IDs in its own environment.

## Try the builder

[Open Project Desk](https://nextjs-clerk-loops-starter.vercel.app) or run it locally with Node.js 22 or later.

```sh
npm ci
npm run dev
```

At [localhost:3000](http://localhost:3000), change the name, workspace and first action. Choose **Loops code** to copy a matching TypeScript example. The builder runs without credentials and sends nothing.

For a single transactional welcome email, follow the [template guide](https://nextjs-clerk-loops-starter.vercel.app/setup#template). Only that example uses `WELCOME_EMAIL_ID`. For a welcome email and a conditional reminder, use the Clerk workflow below. Choose one welcome email per signup.

## Connect your accounts

For real signups, copy `.env.example` to `.env.local` and fill in the five values in this table. Use a separate Clerk app, Postgres database and Loops workspace for testing. Only the publishable key goes in the browser.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Publishable key from [Clerk](https://dashboard.clerk.com/) |
| `CLERK_SECRET_KEY` | Secret key from the same Clerk app |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Signing secret for the endpoint below |
| `DATABASE_URL` | Postgres connection string for this environment |
| `LOOPS_API_KEY` | Server-side [Loops API key](https://app.loops.so/settings?page=api) with permission to update contacts and send events |

1. **Create the tables.** Run `npm run db:migrate` from the repository root. The command reads `.env.local`. An existing shell variable takes precedence. Check the target database before running it.
2. **Configure Clerk.** Require email verification at signup. Create a webhook for `user.created` at `https://your-host/api/webhooks/clerk`. For local development, expose the route through an HTTPS tunnel. Copy the endpoint signing secret into your environment.
3. **Configure Loops.** Verify your sending domain. Create a **Date** contact property named `onboardingCompletedAt` and an event named `userSignedUp`. Use this app as the only source of that signup event.
4. **Build the workflow.** Use the steps below. Link both emails to your deployment’s `/dashboard` page. Check sender details, consent, mailing list eligibility and unsubscribe settings before selecting **Start**.
5. **Restart or redeploy.** Select **Sign up** on the home page to create a test account. Open **Workspace** to create a project.

### Loops workflow

| Step | Setting |
| --- | --- |
| Event received | `userSignedUp`, once per contact |
| Send email | Welcome the user and link to the workspace |
| Timer | Wait 3 days |
| Audience filter | `onboardingCompletedAt` is empty. Apply to **All following nodes** |
| Send email | Remind the user to create their first project |

Put the filter **after** the timer so it sees projects created during the wait. The workflow handles timing. The app needs no scheduled job.

### Database changes

`npm run db:migrate` applies the checked-in migrations. If you change [the schema](db/schema.ts), install `drizzle-kit` as a dev dependency and run `npx drizzle-kit generate --dialect=postgresql --schema=./db/schema.ts`. Review the generated SQL before applying it.

### What to verify

Run `npm test` for the migration, webhook and sync tests. They use disposable in-memory Postgres and stub Loops responses. Run `npm run build` to check production compilation.

For a delivery test, use two fresh addresses you control. In a separate test workflow, shorten the timer to a few minutes. Restore three days before launch.

| Action | Expected result |
| --- | --- |
| Sign up both users | Each gets one welcome email |
| Replay a successful delivery in Clerk | No second signup event for that user |
| Create a project for one user | Only that contact has a completion date |
| Let the timer expire | Only the eligible user without a project gets a reminder |

### How retries work

The [Clerk webhook](app/api/webhooks/clerk/route.ts) checks the signature and the primary email’s verification status. The [onboarding code](lib/onboarding.ts) sends [one event](https://loops.so/docs/api-reference/send-event) with the verified email, Clerk user ID and a stable idempotency key. Loops creates or updates the contact as part of that request. A failed sync returns HTTP 503 so Clerk can retry.

Only a confirmed event creates a receipt. If Loops returns 409 without a receipt, the app logs the webhook delivery ID and returns 503. A previous request may still be in flight or may have failed after reserving the key. Check the contact’s event history before replaying the webhook. [Loops recognizes the same key for 24 hours](https://loops.so/docs/api-reference/send-event). A later retry can create another event, so set the workflow to run once per contact.

Postgres keeps one first project per Clerk user. If Loops is unavailable, the dashboard shows **Retry sync**. Retrying sends the original creation time. Until that update succeeds, the user may still receive a reminder. Monitor failed syncs in production.

### Deploy on Vercel

Import the repository with the Next.js preset. Use the root directory, `npm ci` and `npm run build`. Until all five variables are set, the builder works and the webhook returns HTTP 503. To enable signup, configure the five variables for the target environment, migrate that database, use the deployed URL for Clerk’s webhook and redeploy. If you use deployment protection, make sure Clerk can reach the endpoint. Keep preview deployments separate from production credentials.

[Next.js guide](https://loops.so/docs/guides/nextjs) · [Clerk integration](https://loops.so/docs/integrations/clerk) · [Onboarding completion recipe](https://loops.so/docs/guides/onboarding-completion)

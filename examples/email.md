# Add email to a Next.js app

This optional example uses [Loops](https://loops.so/docs) for individual service messages, automated follow-ups and newsletters. It has no effect on the app until you add the package and configure an account.

## Set up

Use `npm install loops@8.1.0`. Keep `LOOPS_API_KEY` on the server. Verify a sending domain before going live. The receipt needs a published transactional template with an `orderId` text variable. An editor can update the message in Loops.

The example imports `server-only`. If your project doesn’t already have it, run `npm install server-only` alongside the SDK.

```ts
import "server-only";
import { LoopsClient } from "loops";

export function email(apiKey: string) {
  const loops = new LoopsClient(apiKey);
  return {
    receipt(address: string, orderId: string, templateId: string, key: string) {
      return loops.sendTransactionalEmail({
        email: address,
        transactionalId: templateId,
        addToAudience: false,
        dataVariables: { orderId },
        headers: { "Idempotency-Key": key },
      });
    },
    started(userId: string, key: string) {
      return loops.sendEvent({
        userId,
        eventName: "projectStarted",
        contactProperties: { finished: false },
        headers: { "Idempotency-Key": key },
      });
    },
    finished(userId: string) {
      return loops.updateContact({ userId, properties: { finished: true } });
    },
    announcement(name: string, mailingListId: string, audienceSegmentId: string) {
      if (!mailingListId.trim() || !audienceSegmentId.trim()) {
        throw new Error("Choose the mailing list and segment");
      }
      return loops.createCampaign({ name, mailingListId, audienceSegmentId });
    },
  };
}
```

## Connect it to the app

- **Service message.** Call `receipt` after a successful purchase. Keep newsletter enrollment separate. Use the template’s exact variables.
- **Automated follow-ups.** For an existing subscriber, create the boolean contact property `finished`. Trigger a workflow on `projectStarted`. Add an audience check for `finished = false` with scope **All following nodes** ahead of the delays. Record completion with `finished`. Ignore stale starts. For overlapping projects, check each project in your own app.
- **Broadcast.** Choose a reviewed mailing list and one complete segment. Open the returned draft URL to add content, check the audience and schedule it in Loops. Keep opt-outs intact.

Await each operation.

For follow-ups, keep the subscriber’s `userId` stable. If they change their email address, [update that contact](https://loops.so/docs/api-reference/update-contact) with the same ID and the new verified address.

Use an opaque key such as a random UUID. Keep email addresses and other personal data out of the key.

Save a unique request key of 1 to 100 printable ASCII characters without spaces for each receipt and each event. Record the original request and outcome without credentials. If a retry is safe and still needed, reuse that key and payload within 24 hours.

After a timeout, a duplicate-key `409` or an unclear error, pause retries and check the original outcome. Even a `400` can follow a queued send. A `409` only tells you the key is reserved. Never switch keys to bypass a conflict. Keep unresolved requests for review beyond 24 hours. Key expiry does not make a resend safe.

If Loops rejects a receipt, first confirm that the email never entered the queue. Then fix the issue, such as an unpublished template, invalid variables or an unverified domain, and save a new key for the corrected request.

Confirm delivery separately. If a campaign request times out, check for an existing draft before creating another one.

Test with mocked HTTP before connecting an account. See [the SDK](https://loops.so/docs/sdks/javascript), [workflows](https://loops.so/docs/workflows) and [campaigns](https://loops.so/docs/api-reference/examples/campaigns).

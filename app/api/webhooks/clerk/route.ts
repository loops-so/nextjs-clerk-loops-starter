import type { NextRequest } from "next/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { APIError } from "loops";
import { isConfigured } from "@/lib/config";
import { welcome } from "@/lib/onboarding";

export async function POST(request: NextRequest) {
  if (!isConfigured()) {
    return new Response("Webhook is not configured", { status: 503 });
  }
  let event;
  try {
    event = await verifyWebhook(request);
  } catch {
    return new Response("Invalid webhook", { status: 400 });
  }
  if (event.type !== "user.created") return new Response(null, { status: 204 });
  const { id: userId, email_addresses, primary_email_address_id } = event.data;
  const primary = email_addresses.find((address) => address.id === primary_email_address_id);
  if (primary?.verification?.status !== "verified") return new Response(null, { status: 204 });

  try {
    await welcome({ userId, email: primary.email_address });
  } catch (error) {
    console.error("Signup sync failed", {
      delivery: request.headers.get("svix-id"),
      status: error instanceof APIError ? error.statusCode : "unconfirmed",
    });
    return new Response("Could not sync signup", { status: 503 });
  }
  return new Response(null, { status: 204 });
}

import crypto from "node:crypto";
import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { savePurchaseRecord } from "@/lib/database";

export const runtime = "nodejs";

function timingSafeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);

  if (left.length !== right.length) {
    return false;
  }

  return crypto.timingSafeEqual(left, right);
}

async function handleStripeWebhook(rawBody: string, signature: string) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeSecret || !webhookSecret) {
    throw new Error("Stripe webhook secrets are not configured.");
  }

  const stripe = new Stripe(stripeSecret);
  const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

  if (event.type !== "checkout.session.completed") {
    return;
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const email = session.customer_details?.email?.trim().toLowerCase();

  if (!email) {
    return;
  }

  await savePurchaseRecord({
    email,
    provider: "stripe",
    sourceId: session.id,
    purchasedAt: new Date().toISOString(),
  });
}

async function handleLemonSqueezyWebhook(rawBody: string, signature: string) {
  const webhookSecret =
    process.env.LEMONSQUEEZY_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error("LemonSqueezy webhook secret is not configured.");
  }

  const digest = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!timingSafeEqual(digest, signature)) {
    throw new Error("Invalid LemonSqueezy signature.");
  }

  const payload = JSON.parse(rawBody) as {
    meta?: { event_name?: string };
    data?: {
      id?: string;
      attributes?: {
        user_email?: string;
        created_at?: string;
      };
    };
  };

  const eventName = payload.meta?.event_name ?? "";

  if (
    eventName !== "order_created" &&
    eventName !== "subscription_created" &&
    eventName !== "subscription_payment_success"
  ) {
    return;
  }

  const email = payload.data?.attributes?.user_email?.trim().toLowerCase();
  const sourceId = payload.data?.id;

  if (!email || !sourceId) {
    return;
  }

  await savePurchaseRecord({
    email,
    provider: "lemonsqueezy",
    sourceId,
    purchasedAt: payload.data?.attributes?.created_at ?? new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  const stripeSignature = req.headers.get("stripe-signature");
  const lemonSignature = req.headers.get("x-signature");
  const rawBody = await req.text();

  try {
    if (stripeSignature) {
      await handleStripeWebhook(rawBody, stripeSignature);
      return NextResponse.json({ received: true, provider: "stripe" });
    }

    if (lemonSignature) {
      await handleLemonSqueezyWebhook(rawBody, lemonSignature);
      return NextResponse.json({ received: true, provider: "lemonsqueezy" });
    }

    return NextResponse.json(
      { error: "Missing webhook signature header." },
      { status: 400 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Webhook processing failed.",
      },
      { status: 400 },
    );
  }
}

import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { buildAccessCookie, getAccessFromRequest } from "@/lib/auth";
import {
  hasPurchaseForEmail,
  savePurchaseRecord,
} from "@/lib/database";
import { getStripeMetrics } from "@/lib/integrations/stripe";

export const runtime = "nodejs";

interface UnlockBody {
  sessionId?: string;
  email?: string;
}

export async function GET(req: NextRequest) {
  const access = getAccessFromRequest(req);

  if (!access) {
    return NextResponse.json(
      {
        error: "Access locked. Complete checkout to unlock dashboard metrics.",
      },
      { status: 402 },
    );
  }

  const metrics = await getStripeMetrics();

  return NextResponse.json({
    data: metrics,
    source: process.env.STRIPE_SECRET_KEY ? "stripe-live" : "stripe-fallback",
  });
}

export async function POST(req: NextRequest) {
  let body: UnlockBody;

  try {
    body = (await req.json()) as UnlockBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const emailInput = body.email?.trim().toLowerCase();

  if (body.sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.retrieve(body.sessionId);

      if (session.payment_status !== "paid") {
        return NextResponse.json(
          { error: "Checkout session is not paid yet." },
          { status: 402 },
        );
      }

      const email =
        session.customer_details?.email?.trim().toLowerCase() || emailInput;

      if (!email) {
        return NextResponse.json(
          {
            error:
              "Payment verified but no customer email was available for access assignment.",
          },
          { status: 409 },
        );
      }

      await savePurchaseRecord({
        email,
        provider: "stripe",
        sourceId: session.id,
        purchasedAt: new Date().toISOString(),
      });

      const cookie = buildAccessCookie(email);
      const response = NextResponse.json({ unlocked: true, email });
      response.cookies.set(cookie.name, cookie.value, cookie.options);

      return response;
    } catch {
      return NextResponse.json(
        { error: "Unable to verify Stripe session." },
        { status: 400 },
      );
    }
  }

  if (emailInput && (await hasPurchaseForEmail(emailInput))) {
    const cookie = buildAccessCookie(emailInput);
    const response = NextResponse.json({ unlocked: true, email: emailInput });
    response.cookies.set(cookie.name, cookie.value, cookie.options);

    return response;
  }

  return NextResponse.json(
    {
      error:
        "Unlock failed. Provide a valid Stripe session ID or an email that has a recorded completed purchase.",
    },
    { status: 402 },
  );
}

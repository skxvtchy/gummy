import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

// Stripe calls this endpoint after checkout events. Point a webhook at
// https://<your-domain>/api/webhooks/stripe and set STRIPE_WEBHOOK_SECRET.
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  // The raw body is required for signature verification.
  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      if (session.payment_status === "paid") {
        // TODO: fulfil the order here (save to your database, notify your
        // warehouse, send a confirmation email, etc.).
        console.log("[stripe webhook] order paid", {
          id: session.id,
          amount: session.amount_total,
          email: session.customer_details?.email ? "(provided)" : "(none)",
          cart: session.metadata?.cart,
        });
      }
      break;
    }
    case "checkout.session.async_payment_failed": {
      console.warn("[stripe webhook] async payment failed", event.data.object.id);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

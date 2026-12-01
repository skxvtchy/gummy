import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { BRAND } from "@/lib/brand";
import {
  EXPRESS_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING,
  flavorOptionName,
  resolveCart,
} from "@/lib/catalog";
import { getSiteOrigin, getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      {
        error:
          "Checkout isn't connected yet. Add STRIPE_SECRET_KEY to your environment variables to enable Stripe.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const lines = resolveCart((body as { items?: unknown } | null)?.items);
  if (!lines) {
    return NextResponse.json({ error: "Your cart looks invalid. Try refreshing the page." }, { status: 400 });
  }

  const origin = getSiteOrigin(req);
  // Stripe can only show product images it can download over HTTPS.
  const canShowImages = origin.startsWith("https://");
  const subtotal = lines.reduce((sum, l) => sum + l.unitAmount * l.quantity, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = lines.map((line) => ({
    quantity: line.quantity,
    price_data: {
      currency: "usd",
      unit_amount: line.unitAmount,
      product_data: {
        name: `${BRAND.name} ${line.product.name}: ${flavorOptionName(line.flavorId)}`,
        description: `${line.product.count} caffeinated gummies. ${line.product.blurb}`,
        images: canShowImages ? [`${origin}/api/product-image/${line.flavorId}`] : undefined,
        metadata: { productId: line.product.id, flavorId: line.flavorId },
      },
    },
  }));

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: freeShipping ? "Free standard shipping" : "Standard shipping",
            fixed_amount: { amount: freeShipping ? 0 : STANDARD_SHIPPING, currency: "usd" },
            delivery_estimate: {
              minimum: { unit: "business_day", value: 3 },
              maximum: { unit: "business_day", value: 5 },
            },
          },
        },
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: "Express shipping",
            fixed_amount: { amount: EXPRESS_SHIPPING, currency: "usd" },
            delivery_estimate: {
              minimum: { unit: "business_day", value: 1 },
              maximum: { unit: "business_day", value: 2 },
            },
          },
        },
      ],
      metadata: {
        cart: lines
          .map((l) => `${l.product.id}:${l.flavorId}x${l.quantity}`)
          .join(",")
          .slice(0, 500),
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=canceled#shop`,
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL");
    }
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] failed to create session", err);
    return NextResponse.json(
      { error: "We couldn't start checkout. Please try again in a moment." },
      { status: 502 },
    );
  }
}

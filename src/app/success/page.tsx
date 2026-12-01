import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type Stripe from "stripe";
import { ClearCart } from "@/components/cart/ClearCart";
import { GummyBearIcon } from "@/components/ui/icons";
import { FLAVORS, formatPrice } from "@/lib/catalog";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

const RAIN = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53) % 100,
  delay: (i * 0.37) % 2.8,
  size: 28 + ((i * 17) % 30),
  color: FLAVORS[i % FLAVORS.length].color,
}));

function GummyRain() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {RAIN.map((g, i) => (
        <div key={i} className="absolute top-0 animate-rain" style={{ left: `${g.left}%`, animationDelay: `${g.delay}s` }}>
          <GummyBearIcon color={g.color} style={{ width: g.size }} />
        </div>
      ))}
    </div>
  );
}

type OrderResult =
  | { kind: "paid"; session: Stripe.Checkout.Session; lines: Stripe.LineItem[] }
  | { kind: "pending" }
  | { kind: "missing" };

async function loadOrder(sessionId: string | undefined): Promise<OrderResult> {
  const stripe = getStripe();
  if (!stripe || !sessionId || !sessionId.startsWith("cs_")) return { kind: "missing" };
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "unpaid") return { kind: "pending" };
    const lines = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 50 });
    return { kind: "paid", session, lines: lines.data };
  } catch {
    return { kind: "missing" };
  }
}

async function OrderDetails({ searchParams }: { searchParams: PageProps<"/success">["searchParams"] }) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : undefined;
  const order = await loadOrder(sessionId);

  if (order.kind === "missing") {
    return (
      <div className="text-center">
        <h1 className="display text-5xl sm:text-6xl">Hmm, no order here.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-ink/70">
          We couldn&apos;t find that checkout session. If you were charged, check your inbox for a receipt from Stripe.
        </p>
        <Link href="/#shop" className="btn btn-primary mt-8 text-lg">
          Back to the shop
        </Link>
      </div>
    );
  }

  if (order.kind === "pending") {
    return (
      <div className="text-center">
        <h1 className="display text-5xl sm:text-6xl">Almost there…</h1>
        <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-ink/70">
          Your payment is still processing. We&apos;ll email you as soon as it clears.
        </p>
        <Link href="/" className="btn btn-primary mt-8 text-lg">
          Back home
        </Link>
      </div>
    );
  }

  const { session, lines } = order;
  const firstName = session.customer_details?.name?.split(" ")[0];

  return (
    <>
      <ClearCart />
      <GummyRain />
      <div className="relative text-center">
        <p className="eyebrow">Order confirmed</p>
        <h1 className="display mt-4 text-[clamp(3rem,8vw,5.5rem)]">
          {firstName ? `${firstName}, your` : "Your"} <span className="candy-text inline-block -rotate-2">buzz</span> is on the way!
        </h1>
        {session.customer_details?.email ? (
          <p className="mt-4 text-lg font-semibold text-ink/70">
            A receipt is headed to <strong className="text-ink">{session.customer_details.email}</strong>.
          </p>
        ) : null}
      </div>
      <div className="sticker relative mx-auto mt-10 max-w-lg p-6 text-left">
        <ul className="flex flex-col gap-3">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-4 font-bold">
              <span>
                {l.quantity} × {l.description}
              </span>
              <span>{formatPrice(l.amount_total)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t-[3px] border-ink pt-4 text-lg font-extrabold">
          <span>Total</span>
          <span>{formatPrice(session.amount_total ?? 0)}</span>
        </div>
      </div>
      <div className="relative mt-10 text-center">
        <Link href="/" className="btn btn-primary text-lg">
          Back to the candy shop
        </Link>
      </div>
    </>
  );
}

export default function SuccessPage({ searchParams }: PageProps<"/success">) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#ffc9da_0%,#ffe2e6_55%,#ffd9b8_100%)] px-5 pt-32 pb-20">
      <div className="relative w-full max-w-3xl">
        <Suspense
          fallback={
            <div className="flex flex-col items-center gap-4 text-center">
              <GummyBearIcon color="#ff1f4b" className="w-20 animate-wiggle" />
              <p className="display text-3xl">Checking your order…</p>
            </div>
          }
        >
          <OrderDetails searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

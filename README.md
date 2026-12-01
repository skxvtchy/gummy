# Sunbear: caffeinated gummies storefront

A Next.js storefront for **Sunbear**, a caffeinated gummy brand. It has real-time 3D gummies built with Three.js / React Three Fiber, a cart, and checkout through Stripe. Ready to deploy on Vercel.

## What's inside

- **3D hero:** a big glossy gummy bear drops in, follows your cursor and wobbles like jelly when you click it, with floating bears, bolts and sugar-coated rings around it.
- **Flavor explorer:** spin the bear by dragging, and the 3D scene recolors as you switch flavors. Sour Apple gets a sugar coat.
- **Shop:** three pack sizes × four flavors (plus a variety mix), a slide-out cart saved to `localStorage`, and a free-shipping progress bar.
- **Stripe Checkout:** the server re-prices the cart from `src/lib/catalog.ts` (prices from the browser are never trusted), collects a shipping address, offers standard or express shipping, and accepts promo codes.
- **Order confirmation:** `/success` reads the Stripe session and shows the order, with a gummy-rain celebration.
- **Webhook:** `/api/webhooks/stripe` verifies Stripe signatures and is where you'd fulfil orders.

The gummy shapes are signed distance fields meshed with marching cubes at runtime (`src/components/three/geometry.ts`), so there are no 3D model files to download.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then add your Stripe test key
npm run dev
```

Open http://localhost:3000. Without `STRIPE_SECRET_KEY` the whole site works, but the checkout button shows a "Stripe not connected" message.

## Set up Stripe

1. Copy your **test** secret key (`sk_test_...`) from the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys) into `STRIPE_SECRET_KEY`.
2. Check out with test card `4242 4242 4242 4242`, any future expiry date and any CVC.
3. Optional webhook for local testing:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Put the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET`.

No products need to be created in Stripe: line items are built from the catalog at checkout time.

## Deploy to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new). The Next.js preset needs no extra configuration.
2. Under **Settings → Environment Variables**, add `STRIPE_SECRET_KEY` (and optionally `NEXT_PUBLIC_SITE_URL` with your domain).
3. In Stripe, add a webhook endpoint at `https://<your-domain>/api/webhooks/stripe` for the `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed` events, then set `STRIPE_WEBHOOK_SECRET`.
4. Redeploy. Switch to live keys when you're ready to take real payments.

## Make it yours

| What | Where |
| --- | --- |
| Brand name, tagline, support email | `src/lib/brand.ts` |
| Flavors, colors, pack sizes, prices, shipping rules, nutrition numbers | `src/lib/catalog.ts` |
| Gummy shapes | `src/components/three/geometry.ts` |
| Jelly material and sugar coat | `src/components/three/Gummy.tsx` |
| Page sections | `src/components/sections/` |

Before launching, check the product claims, nutrition numbers and the caffeine warnings in the FAQ and footer against your real product and with your own advisors.

## Tech

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, Three.js + @react-three/fiber + drei, Motion, and Stripe.

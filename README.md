# Sunbear: caffeinated gummies (coming soon)

A Next.js pre-launch site for **Sunbear**, a caffeinated gummy brand. It has real-time 3D gummies built with Three.js / React Three Fiber and a waitlist that collects emails and flavor votes. Ready to deploy on Vercel.

## What's inside

- **3D hero:** a big glossy gummy bear drops in, follows your cursor and wobbles like jelly when you click it, with floating bears, bolts and sugar-coated rings around it.
- **Flavor explorer:** spin the bear by dragging, and the 3D scene recolors as you switch flavors. Sour Apple gets a sugar coat. "I want ___ first" jumps to the waitlist with that flavor picked.
- **Waitlist, front and center:** the email signup and flavor vote sit right in the hero, so it's the first thing visitors see. Signups get their place in line ("You're #42"), a share button, and a header badge that remembers them on that device. Every other call to action on the page scrolls back up to it.
- **Spam protection:** email validation, a hidden honeypot field, de-duplication (case-insensitive) and a per-IP rate limit.
- **CSV export** of the list, protected by a secret token.

The gummy shapes are signed distance fields meshed with marching cubes at runtime (`src/components/three/geometry.ts`), so there are no 3D model files to download.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. In `npm run dev` without Redis configured, signups are kept in memory so you can try the form. A production build refuses signups until Redis is connected, so no emails are silently lost.

## Deploy to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new). The Next.js preset needs no extra configuration.
2. In the project, open **Storage**, add **Upstash for Redis** (free tier is fine) and connect it to the project. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Under **Settings → Environment Variables**, add `WAITLIST_EXPORT_TOKEN` (any long random string).
4. Redeploy.

## Get your signups

Download a CSV (`email, flavor, joined_at`):

```bash
curl -H "Authorization: Bearer $WAITLIST_EXPORT_TOKEN" https://<your-domain>/api/waitlist/export -o waitlist.csv
```

You can also browse the data in the Upstash console:

| Key | Type | Contents |
| --- | --- | --- |
| `waitlist:emails` | sorted set | email → signup time (ms) |
| `waitlist:flavor` | hash | email → favorite flavor |
| `waitlist:votes` | hash | flavor → number of signups |

## Make it yours

| What | Where |
| --- | --- |
| Brand name, tagline, support email | `src/lib/brand.ts` |
| Flavors, colors, nutrition numbers | `src/lib/catalog.ts` |
| Waitlist storage and rate limit | `src/lib/waitlist.ts` |
| Gummy shapes | `src/components/three/geometry.ts` |
| Jelly material and sugar coat | `src/components/three/Gummy.tsx` |
| Waitlist form | `src/components/sections/Waitlist.tsx` |
| Page sections | `src/components/sections/` |

Before launching, check the product claims, nutrition numbers and caffeine warnings in the FAQ and footer against your real product, and make sure the privacy promise in the waitlist form and FAQ ("we never sell your info") matches what you'll actually do.

## Tech

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, Three.js + @react-three/fiber + drei, Motion, and Upstash Redis.

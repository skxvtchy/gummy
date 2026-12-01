"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { GummyBearIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/lib/brand";
import {
  FLAVORS,
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  VARIETY,
  flavorOptionColor,
  flavorOptionName,
  formatPrice,
  type FlavorOptionId,
  type Product,
} from "@/lib/catalog";

const VARIETY_BG = `linear-gradient(160deg, ${FLAVORS.map((f, i) => `${f.color} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`;

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => {
    const v = (n >> s) & 255;
    return Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  };
  return `rgb(${c(16)} ${c(8)} ${c(0)})`;
}

function Bears({ flavorId, size, n }: { flavorId: FlavorOptionId; size: string; n: number }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <GummyBearIcon
          key={i}
          color={flavorId === "variety" ? FLAVORS[i % FLAVORS.length].color : flavorOptionColor(flavorId)}
          className={`${size} drop-shadow-[0_3px_0_rgba(42,11,30,0.25)]`}
          style={{ transform: `rotate(${((i * 37) % 50) - 25}deg)` }}
        />
      ))}
    </>
  );
}

function ProductArt({ product, flavorId }: { product: Product; flavorId: FlavorOptionId }) {
  const color = flavorOptionColor(flavorId);
  const bg = flavorId === "variety" ? VARIETY_BG : `linear-gradient(160deg, ${shade(color, 0.45)}, ${color} 55%, ${shade(color, -0.3)})`;

  if (product.id === "jar") {
    return (
      <div className="relative flex flex-col items-center transition-transform duration-300 group-hover:-rotate-3">
        <div className="relative z-10 h-7 w-36 rounded-t-xl rounded-b-md border-[3px] border-ink" style={{ background: bg }}>
          <div className="absolute inset-x-2 top-1.5 h-1 rounded-full bg-white/40" />
        </div>
        <div className="relative -mt-1 h-44 w-44 overflow-hidden rounded-[2.2rem] border-[3px] border-ink bg-white/50 backdrop-blur-sm">
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap-reverse justify-center gap-0 p-2">
            <Bears flavorId={flavorId} size="w-11 -m-1" n={14} />
          </div>
          <div className="absolute inset-x-3 top-12 rounded-xl border-2 border-ink bg-white px-2 py-1.5 text-center">
            <p className="display text-lg leading-none">{BRAND.name}</p>
            <p className="text-[10px] font-extrabold tracking-wider uppercase">{product.count} gummies</p>
          </div>
          <div className="absolute top-3 left-3 h-32 w-3 rounded-full bg-white/70" />
        </div>
      </div>
    );
  }

  const big = product.id === "daily";
  return (
    <div className="relative transition-transform duration-300 group-hover:rotate-3">
      <div
        className={`relative overflow-hidden rounded-[1.2rem_1.2rem_2rem_2rem] border-[3px] border-ink ${big ? "h-56 w-44" : "h-48 w-36"}`}
        style={{ background: bg }}
      >
        <div className="absolute inset-x-3 top-3 h-1.5 rounded-full bg-ink/25" />
        <div className="absolute inset-x-3 top-8 rounded-xl border-2 border-ink bg-white px-2 py-1.5 text-center">
          <p className={`display leading-none ${big ? "text-xl" : "text-lg"}`}>{BRAND.name}</p>
          <p className={`font-extrabold tracking-wide whitespace-nowrap uppercase ${big ? "text-[10px]" : "text-[8px]"}`}>Caffeine gummies</p>
        </div>
        <div className="absolute bottom-3 left-1/2 grid h-[42%] w-[68%] -translate-x-1/2 place-items-center rounded-[50%] border-2 border-ink bg-white/85">
          <div className="flex -space-x-3 transition-transform duration-300 group-hover:-translate-y-1">
            <Bears flavorId={flavorId} size={big ? "w-12" : "w-10"} n={flavorId === "variety" ? 3 : 2} />
          </div>
        </div>
        <div className="absolute top-20 left-2 h-24 w-2.5 rounded-full bg-white/45" />
      </div>
    </div>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const [flavorId, setFlavorId] = useState<FlavorOptionId>("cherry");
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const options: { id: FlavorOptionId; color: string; label: string }[] = [
    ...FLAVORS.map((f) => ({ id: f.id, color: f.color, label: f.short })),
    { id: VARIETY.id, color: VARIETY.color, label: VARIETY.short },
  ];
  const featured = product.tag === "Most popular";

  return (
    <Reveal delay={index * 0.1} className="h-full">
      <article
        className={`group sticker relative flex h-full flex-col p-6 ${featured ? "bg-blush lg:-translate-y-4" : ""}`}
        aria-label={product.name}
      >
        {product.tag ? (
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 rotate-[-3deg] rounded-full border-[3px] border-ink bg-lemon px-4 py-1 text-sm font-extrabold whitespace-nowrap shadow-[3px_3px_0_var(--color-ink)]">
            {product.tag}
          </span>
        ) : null}

        <div className="grid h-64 place-items-center">
          <ProductArt product={product} flavorId={flavorId} />
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="display text-3xl">{product.name}</h3>
            <p className="mt-1 font-semibold text-ink/70">
              {product.count} gummies · {product.blurb}
            </p>
          </div>
          <div className="text-right">
            <p className="display text-3xl">{formatPrice(product.price)}</p>
            {product.compareAt ? <p className="font-bold text-ink/50 line-through">{formatPrice(product.compareAt)}</p> : null}
          </div>
        </div>
        <p className="mt-1 text-sm font-bold text-cherry">{formatPrice(Math.round(product.price / product.count))} per gummy</p>

        <fieldset className="mt-5">
          <legend className="text-sm font-extrabold">
            Flavor: <span className="font-semibold">{flavorOptionName(flavorId)}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((o) => (
              <label
                key={o.id}
                className={`cursor-pointer rounded-full border-[3px] px-3 py-1 text-sm font-extrabold transition-all has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-razz ${
                  flavorId === o.id ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name={`flavor-${product.id}`}
                  value={o.id}
                  checked={flavorId === o.id}
                  onChange={() => setFlavorId(o.id)}
                  className="sr-only"
                />
                <span
                  className="mr-1.5 inline-block size-3 rounded-full border border-ink align-[-1px]"
                  style={{ background: o.id === "variety" ? VARIETY_BG : o.color }}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            add(product.id, flavorId);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
          }}
          className={`btn mt-6 w-full text-lg ${featured ? "btn-primary" : "btn-yellow"}`}
        >
          {added ? "Added! 🎉" : "Add to cart"}
        </motion.button>
      </article>
    </Reveal>
  );
}

export function Shop() {
  return (
    <section id="shop" className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#ffe2e9,var(--color-cream)_60%)] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="text-center">
          <p className="eyebrow">Shop</p>
          <h2 className="display mx-auto mt-4 max-w-3xl text-[clamp(2.6rem,6vw,5rem)]">
            Grab your <span className="candy-text inline-block rotate-2">stash.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg font-semibold text-ink/70">
            Free shipping on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}. Mix flavors, stack pouches, share (or don&apos;t).
          </p>
        </Reveal>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>

        <Reveal delay={0.2}>
          <ul className="mx-auto mt-14 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-extrabold">
            <li className="flex items-center gap-2">🔒 Secure checkout by Stripe</li>
            <li className="flex items-center gap-2">🚚 Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
            <li className="flex items-center gap-2">🏷️ Promo codes welcome at checkout</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

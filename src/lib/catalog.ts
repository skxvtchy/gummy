// Product catalog. Imported by client components (for display) and by the
// checkout API route (for pricing). The server only trusts prices from
// this file, never prices sent by the browser.

export type FlavorId = "cherry" | "mango" | "razz" | "apple";
export type FlavorOptionId = FlavorId | "variety";
export type ProductId = "starter" | "daily" | "jar";

export type Flavor = {
  id: FlavorId;
  name: string;
  short: string;
  /** Main gummy color */
  color: string;
  /** Darker shade for text/accents */
  deep: string;
  /** Pastel background for the flavor's section */
  bg: string;
  notes: string[];
  description: string;
  /** Sour flavors get a sugar-crystal coat in 3D */
  sour: boolean;
};

export const FLAVORS: Flavor[] = [
  {
    id: "cherry",
    name: "Cherry Charge",
    short: "Cherry",
    color: "#ff1f4b",
    deep: "#a3002b",
    bg: "#ffd9e1",
    notes: ["Black cherry", "Squeeze of lime", "Candy-shop finish"],
    description:
      "Deep, juicy black cherry with a tart little kick. It's our original flavor and still the favorite.",
    sour: false,
  },
  {
    id: "mango",
    name: "Mango Mayhem",
    short: "Mango",
    color: "#ff8c00",
    deep: "#a34a00",
    bg: "#ffe6c7",
    notes: ["Ripe Alphonso mango", "Passionfruit", "Sunshine"],
    description:
      "Sticky-sweet ripe mango with a passionfruit pop. Tastes like a beach day, works like a double shot.",
    sour: false,
  },
  {
    id: "razz",
    name: "Blue Razz Rush",
    short: "Blue Razz",
    color: "#2b6bff",
    deep: "#0a2f99",
    bg: "#d8e4ff",
    notes: ["Blue raspberry", "Icy cool finish", "Zero chill"],
    description:
      "Electric blue raspberry with an icy finish. Bright, bold, and gone in about three seconds.",
    sour: false,
  },
  {
    id: "apple",
    name: "Sour Apple Spark",
    short: "Sour Apple",
    color: "#5fcf1f",
    deep: "#2c6e00",
    bg: "#e1f8d2",
    notes: ["Green apple", "Sour sugar coat", "Pucker-up zing"],
    description:
      "Mouth-puckering green apple rolled in sour sugar crystals. Wakes up your taste buds first, then the rest of you.",
    sour: true,
  },
];

export const VARIETY = {
  id: "variety" as const,
  name: "Variety Mix",
  short: "Mix",
  color: "#ff4fa3",
};

export type Product = {
  id: ProductId;
  name: string;
  count: number;
  /** Price in cents (USD) */
  price: number;
  /** Optional "was" price in cents */
  compareAt?: number;
  tag?: string;
  blurb: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "starter",
    name: "Starter Pouch",
    count: 20,
    price: 1800,
    blurb: "10 servings. Find your flavor.",
  },
  {
    id: "daily",
    name: "Daily Pouch",
    count: 40,
    price: 3200,
    compareAt: 3600,
    tag: "Most popular",
    blurb: "20 servings. A month of mornings.",
  },
  {
    id: "jar",
    name: "Mega Jar",
    count: 100,
    price: 6500,
    compareAt: 9000,
    tag: "Best value",
    blurb: "50 servings. For the whole crew.",
  },
];

export const NUTRITION = {
  caffeinePerGummy: 40,
  theaninePerGummy: 50,
  caloriesPerGummy: 15,
  sugarPerGummy: 2,
  gummiesPerServing: 2,
  maxGummiesPerDay: 6,
};

export const FREE_SHIPPING_THRESHOLD = 3500; // cents
export const STANDARD_SHIPPING = 495; // cents
export const EXPRESS_SHIPPING = 1295; // cents
export const MAX_QTY_PER_LINE = 20;
export const MAX_LINES = 24;

export function getFlavor(id: string): Flavor | undefined {
  return FLAVORS.find((f) => f.id === id);
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function flavorOptionName(id: FlavorOptionId): string {
  return id === "variety" ? VARIETY.name : (getFlavor(id)?.name ?? id);
}

export function flavorOptionColor(id: FlavorOptionId): string {
  return id === "variety" ? VARIETY.color : (getFlavor(id)?.color ?? "#ff1f4b");
}

export function isFlavorOption(id: unknown): id is FlavorOptionId {
  return id === "variety" || FLAVORS.some((f) => f.id === id);
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export type CartLineInput = {
  productId: string;
  flavorId: string;
  quantity: number;
};

export type ResolvedLine = {
  product: Product;
  flavorId: FlavorOptionId;
  quantity: number;
  unitAmount: number;
};

/**
 * Validates untrusted cart input against the catalog. Returns null when the
 * input is malformed, so the caller can reject the request.
 */
export function resolveCart(input: unknown): ResolvedLine[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_LINES) {
    return null;
  }
  const lines: ResolvedLine[] = [];
  for (const raw of input) {
    if (typeof raw !== "object" || raw === null) return null;
    const { productId, flavorId, quantity } = raw as Record<string, unknown>;
    const product = typeof productId === "string" ? getProduct(productId) : undefined;
    if (!product || !isFlavorOption(flavorId)) return null;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QTY_PER_LINE
    ) {
      return null;
    }
    lines.push({ product, flavorId, quantity, unitAmount: product.price });
  }
  return lines;
}

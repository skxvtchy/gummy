// Flavors and nutrition facts, shared by the page and the waitlist API.

export type FlavorId = "cherry" | "mango" | "razz" | "apple";
export type FlavorOptionId = FlavorId | "variety";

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

/** Waitlist option for people who want every flavor. */
export const VARIETY = {
  id: "variety" as const,
  name: "All of them",
  short: "All of them",
  color: "#ff4fa3",
};

export const NUTRITION = {
  caffeinePerGummy: 40,
  theaninePerGummy: 50,
  caloriesPerGummy: 15,
  sugarPerGummy: 2,
  gummiesPerServing: 2,
  maxGummiesPerDay: 6,
};

export function getFlavor(id: string): Flavor | undefined {
  return FLAVORS.find((f) => f.id === id);
}

export function flavorOptionName(id: FlavorOptionId): string {
  return id === "variety" ? VARIETY.name : (getFlavor(id)?.name ?? id);
}

export function isFlavorOption(id: unknown): id is FlavorOptionId {
  return id === "variety" || FLAVORS.some((f) => f.id === id);
}

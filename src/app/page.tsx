import { CheckoutToast } from "@/components/cart/CheckoutToast";
import { Compare } from "@/components/sections/Compare";
import { FAQ } from "@/components/sections/FAQ";
import { Flavors } from "@/components/sections/Flavors";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Science } from "@/components/sections/Science";
import { Shop } from "@/components/sections/Shop";

export default function Home() {
  return (
    <>
      <main className="flex-1">
        <Hero />
        <Marquee />
        <Flavors />
        <Science />
        <Compare />
        <Marquee tilt={1.5} className="bg-bubblegum" />
        <Shop />
        <FAQ />
      </main>
      <Footer />
      <CheckoutToast />
    </>
  );
}

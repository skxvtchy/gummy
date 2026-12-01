"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/** Shows a friendly note when the shopper backs out of Stripe Checkout. */
export function CheckoutToast() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("checkout") !== "canceled") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL after hydration
    setShow(true);
    url.searchParams.delete("checkout");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    const t = setTimeout(() => setShow(false), 5000);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          role="status"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-[3px] border-ink bg-white px-5 py-3 font-extrabold whitespace-nowrap shadow-[4px_4px_0_var(--color-ink)]"
        >
          Checkout canceled. Your cart is saved 🍬
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

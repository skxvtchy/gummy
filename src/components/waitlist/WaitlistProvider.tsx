"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { isFlavorOption, type FlavorOptionId } from "@/lib/catalog";

export type Joined = { position: number; flavor: FlavorOptionId };

type WaitlistContextValue = {
  flavor: FlavorOptionId;
  setFlavor: (f: FlavorOptionId) => void;
  joined: Joined | null;
  setJoined: (j: Joined | null) => void;
  /** Scroll to the signup form, optionally picking a flavor first. */
  goTo: (flavor?: FlavorOptionId) => void;
  inputRef: RefObject<HTMLInputElement | null>;
};

const WaitlistContext = createContext<WaitlistContextValue | null>(null);
const STORAGE_KEY = "sunbear-waitlist-v1";

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [flavor, setFlavor] = useState<FlavorOptionId>("cherry");
  const [joined, setJoinedState] = useState<Joined | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // remember on this device that the visitor already signed up
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Joined | null;
      if (raw && Number.isInteger(raw.position) && isFlavorOption(raw.flavor)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring persisted state after hydration
        setJoinedState(raw);
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const setJoined = useCallback((j: Joined | null) => {
    setJoinedState(j);
    if (j) localStorage.setItem(STORAGE_KEY, JSON.stringify(j));
    else localStorage.removeItem(STORAGE_KEY);
  }, []);

  const goTo = useCallback((f?: FlavorOptionId) => {
    if (f) setFlavor(f);
    const section = document.getElementById("waitlist");
    section?.scrollIntoView({ behavior: "smooth", block: "center" });
    // focus once the smooth scroll has mostly finished
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 650);
  }, []);

  const value = useMemo(
    () => ({ flavor, setFlavor, joined, setJoined, goTo, inputRef }),
    [flavor, joined, setJoined, goTo],
  );

  return <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>;
}

export function useWaitlist() {
  const ctx = useContext(WaitlistContext);
  if (!ctx) throw new Error("useWaitlist must be used inside <WaitlistProvider>");
  return ctx;
}

/** A button that scrolls to the waitlist form (usable from server components). */
export function WaitlistButton({
  children,
  className,
  flavor,
}: {
  children: ReactNode;
  className?: string;
  flavor?: FlavorOptionId;
}) {
  const { goTo } = useWaitlist();
  return (
    <a
      href="#waitlist"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        goTo(flavor);
      }}
    >
      {children}
    </a>
  );
}

import { useId, type SVGProps } from "react";

function mix(hex: string, target: string, amount: number) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(target.slice(1), 16);
  const ch = (v: number, s: number) => (v >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * amount);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
}

/** Glossy 2D gummy bear for UI (cart, product art, success page). */
export function GummyBearIcon(props: { color: string } & SVGProps<SVGSVGElement>) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return <GummyBearArt gradientId={id} {...props} />;
}

/** Hook-free version (also used to render PNGs with next/og). */
export function GummyBearArt({ color, gradientId: id, ...props }: { color: string; gradientId: string } & SVGProps<SVGSVGElement>) {
  const light = mix(color, "#ffffff", 0.45);
  const dark = mix(color, "#000000", 0.35);
  return (
    <svg viewBox="0 0 100 124" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={`g${id}`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={light} />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
      </defs>
      <g fill={`url(#g${id})`}>
        <circle cx="29" cy="17" r="10" />
        <circle cx="71" cy="17" r="10" />
        <ellipse cx="50" cy="35" rx="27" ry="23" />
        <ellipse cx="50" cy="80" rx="30" ry="33" />
        <ellipse cx="21" cy="68" rx="10" ry="16" transform="rotate(-28 21 68)" />
        <ellipse cx="79" cy="68" rx="10" ry="16" transform="rotate(28 79 68)" />
        <ellipse cx="31" cy="108" rx="14" ry="12" />
        <ellipse cx="69" cy="108" rx="14" ry="12" />
      </g>
      <ellipse cx="50" cy="42" rx="10" ry="7" fill={light} opacity="0.55" />
      <circle cx="40" cy="31" r="2.8" fill={dark} opacity="0.55" />
      <circle cx="60" cy="31" r="2.8" fill={dark} opacity="0.55" />
      <circle cx="50" cy="39" r="2.4" fill={dark} opacity="0.5" />
      <ellipse cx="37" cy="22" rx="8" ry="4" transform="rotate(-30 37 22)" fill="#fff" opacity="0.7" />
      <ellipse cx="35" cy="72" rx="5" ry="13" transform="rotate(12 35 72)" fill="#fff" opacity="0.45" />
      <circle cx="26" cy="12" r="2.5" fill="#fff" opacity="0.8" />
      <circle cx="62" cy="95" r="2" fill="#fff" opacity="0.5" />
    </svg>
  );
}

/** Sunbear logo mark: a gummy bear head rising like the sun. */
export function SunBearIcon({ color = "#ff8c00", ...props }: { color?: string } & SVGProps<SVGSVGElement>) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = mix(color, "#ffffff", 0.45);
  const dark = mix(color, "#000000", 0.3);
  const rays = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={`s${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={light} />
          <stop offset="50%" stopColor={color} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
      </defs>
      <g fill="#ffd23f" stroke="#2a0b1e" strokeWidth="2" strokeLinejoin="round">
        {rays.map((deg) => (
          <rect key={deg} x="29" y="1.5" width="6" height="12" rx="3" transform={`rotate(${deg} 32 34)`} />
        ))}
      </g>
      <g fill={`url(#s${id})`} stroke="#2a0b1e" strokeWidth="2.5">
        <circle cx="20.5" cy="22.5" r="6.5" />
        <circle cx="43.5" cy="22.5" r="6.5" />
        <circle cx="32" cy="35" r="16" />
      </g>
      <path d="M20 23.5a4 4 0 0 1 3-4M41.5 19.5a4 4 0 0 1 3 4" stroke="#2a0b1e" strokeOpacity="0.35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="32" cy="40.5" rx="6.5" ry="4.8" fill={light} opacity="0.9" />
      <ellipse cx="32" cy="38.6" rx="2.4" ry="1.7" fill="#2a0b1e" />
      <circle cx="26" cy="32" r="1.9" fill="#2a0b1e" />
      <circle cx="38" cy="32" r="1.9" fill="#2a0b1e" />
      <ellipse cx="25" cy="26" rx="4.5" ry="2.2" transform="rotate(-30 25 26)" fill="#fff" opacity="0.75" />
    </svg>
  );
}

/** Puffy gummy lightning bolt. */
export function BoltIcon({ color = "#ff1f4b", ...props }: { color?: string } & SVGProps<SVGSVGElement>) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = mix(color, "#ffffff", 0.5);
  const dark = mix(color, "#000000", 0.3);
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="50%" stopColor={color} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>
      <path
        d="M30 4h22c3 0 4.5 3 3 5.5L44 30h12c3.2 0 4.6 3.8 2.3 6L18 75c-3 2.8-7.4-.3-5.8-4L22 46H10c-3 0-4.6-3.4-2.7-5.8L26 6c1-1.3 2.4-2 4-2Z"
        fill={`url(#b${id})`}
        stroke={dark}
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <path d="M31 9h12L33 27" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function CartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 7h14l-1.4 10.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 7Z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </svg>
  );
}

export function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.3l-5.6 2.9 1.1-6.3-4.6-4.4 6.3-.9L12 2.8Z" />
    </svg>
  );
}

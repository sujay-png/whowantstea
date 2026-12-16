import { useId } from "react";
import { cn } from "@/lib/utils";
import type { Choice } from "../types";

const OUTER = "M9 8 H71 L63.5 94 Q63 101 56 101 H24 Q17 101 16.5 94 Z";
const INNER = "M13.5 11 H66.5 L59.6 86 Q59.2 90 55 90 H25 Q20.8 90 20.4 86 Z";

const LIQUID = {
  milk: { body: "#b8713d", base: "#a66132", top: "#dda873", topHeight: 7 },
  lime: { body: "#e8a012", base: "#d98507", top: "#f8c84a", topHeight: 3.5 },
  black: { body: "#7d2410", base: "#5c1608", top: "#b5451f", topHeight: 3.5 },
} as const;

function Steam({ y = 0 }: { y?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g className="steam" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <path d="M31 2 C25 -5 37 -11 31 -20" />
        <path d="M48 2 C42 -5 54 -11 48 -20" />
      </g>
    </g>
  );
}

/** Filter coffee: a steel tumbler of froth standing in its davara. */
function CoffeeTumbler({ steam, className }: { steam?: boolean; className?: string }) {
  return (
    <svg viewBox="0 -26 80 130" aria-hidden className={cn("overflow-visible", className)}>
      {steam && <Steam y={-6} />}
      <g stroke="#12343b" strokeWidth="2.5" strokeLinejoin="round">
        <path className="pour" d="M21 17 C20 6 28 3 33 5 C37 0 46 1 49 5 C55 3 60 8 59 17 Z" fill="#c98a52" />
        <path d="M21 17 H59 L54 80 H26 Z" fill="#dfe7e9" />
        <path d="M17 13.5 H63 V19 H17 Z" fill="#f4f8f8" />
        <path d="M11 67 H69 L62 96 Q61 101 56 101 H24 Q19 101 18 96 Z" fill="#c6d2d5" />
        <path d="M6 62 H74 V68 H6 Z" fill="#f4f8f8" />
      </g>
      <g stroke="#fff" strokeWidth="4" strokeLinecap="round">
        <path d="M29 26 L31 54" />
        <path d="M21 75 L25 92" />
      </g>
      <path d="M51 26 L49 54 M58 76 L54.5 92" stroke="#9fb0b5" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** A fluted cutting-chai glass. With no tea in it, it's someone still to answer. */
export function TeaGlass({ tea, steam, className }: { tea: Choice | null; steam?: boolean; className?: string }) {
  const id = useId();

  const liquid = tea && tea in LIQUID ? LIQUID[tea as keyof typeof LIQUID] : null;
  const filled = liquid !== null;

  if (tea === "coffee") return <CoffeeTumbler steam={steam} className={className} />;

  return (
    <svg viewBox="0 -26 80 130" aria-hidden className={cn("overflow-visible", className)}>
      <defs>
        <clipPath id={id}>
          <path d={INNER} />
        </clipPath>
      </defs>

      {steam && <Steam />}

      <path d={OUTER} fill="#fff" fillOpacity={filled ? 0.5 : 0.35} />

      {liquid && (
        <g clipPath={`url(#${id})`}>
          <g key={tea} className="pour">
            <rect x="8" y="23" width="64" height="70" fill={liquid.body} />
            <rect x="8" y="66" width="64" height="27" fill={liquid.base} />
            <rect x="8" y="23" width="64" height={liquid.topHeight} fill={liquid.top} />
          </g>
        </g>
      )}

      {/* Flutes pressed into the glass */}
      <g fill="#fff" fillOpacity={filled ? 0.2 : 0.4}>
        <path d="M21 42 q3.5 -5 7 0 L30 88 h-5 Z" />
        <path d="M36.5 42 q3.5 -5 7 0 L42.5 88 h-5 Z" />
        <path d="M52 42 q3.5 -5 7 0 L55 88 h-5 Z" />
      </g>
      <path d="M18 14 L20.5 38" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".75" />

      <path
        d={OUTER}
        fill="none"
        stroke="#12343b"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeDasharray={filled ? undefined : "5 5"}
        opacity={filled ? 1 : 0.6}
      />

      {tea === "lime" && (
        <g transform="translate(62 11) rotate(18)">
          <circle r="13.5" fill="#5f9a1b" stroke="#12343b" strokeWidth="2.5" />
          <circle r="10.2" fill="#f1f7c4" />
          <g fill="#b5d63d">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M0 -1.600 L3.700 -7.600 Q0 -9.800 -3.700 -7.600 Z" transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}

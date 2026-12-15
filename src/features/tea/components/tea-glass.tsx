import { useId } from "react";
import { cn } from "@/lib/utils";
import type { Choice } from "../types";

const OUTER = "M9 8 H71 L63.5 94 Q63 101 56 101 H24 Q17 101 16.5 94 Z";
const INNER = "M13.5 11 H66.5 L59.6 86 Q59.2 90 55 90 H25 Q20.8 90 20.4 86 Z";

/** A fluted cutting-chai glass. With no tea in it, it's someone still to answer. */
export function TeaGlass({ tea, steam, className }: { tea: Choice | null; steam?: boolean; className?: string }) {
  const id = useId();
  const filled = tea === "milk" || tea === "lime";
  const milk = tea === "milk";

  return (
    <svg viewBox="0 -26 80 130" aria-hidden className={cn("overflow-visible", className)}>
      <defs>
        <clipPath id={id}>
          <path d={INNER} />
        </clipPath>
      </defs>

      {steam && (
        <g className="steam" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <path d="M31 2 C25 -5 37 -11 31 -20" />
          <path d="M48 2 C42 -5 54 -11 48 -20" />
        </g>
      )}

      <path d={OUTER} fill="#fff" fillOpacity={filled ? 0.5 : 0.35} />

      {filled && (
        <g clipPath={`url(#${id})`}>
          <g key={tea} className="pour">
            <rect x="8" y="23" width="64" height="70" fill={milk ? "#b8713d" : "#e8a012"} />
            <rect x="8" y="66" width="64" height="27" fill={milk ? "#a66132" : "#d98507"} />
            <rect x="8" y="23" width="64" height={milk ? 7 : 3.5} fill={milk ? "#dda873" : "#f8c84a"} />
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

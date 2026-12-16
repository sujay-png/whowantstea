"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHOICE_LABEL, DRINKS } from "../lib/format";
import type { Choice } from "../types";
import { TeaGlass } from "./tea-glass";

const TILE = {
  milk: "bg-milk text-milk-foreground",
  lime: "bg-lime text-lime-foreground",
  black: "bg-black-tea text-black-tea-foreground",
  coffee: "bg-coffee text-coffee-foreground",
} as const;

const CORNER = [
  ["rounded-tl-[32px]", "rounded-tr-[32px]"],
  ["rounded-bl-[32px]", "rounded-br-[32px]"],
];

// Two to a row.
const ROWS = [DRINKS.slice(0, 2), DRINKS.slice(2)];

export function TeaPicker({
  value,
  onChoose,
  disabled,
  compact,
}: {
  value: Choice | null;
  onChoose: (choice: Choice) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <div role="group" aria-label="Choose a drink">
      <div className="flex flex-col gap-2">
        {ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2">
            {row.map((tea, column) => {
              const selected = value === tea;
              return (
                <button
                  key={tea}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => onChoose(tea)}
                  className={cn(
                    "tile relative flex min-w-0 basis-0 cursor-pointer flex-col items-center justify-end outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default",
                    TILE[tea],
                    "rounded-lg",
                    CORNER[rowIndex][column],
                    compact ? "gap-1 px-1 pt-3 pb-3" : "gap-3 px-1 pt-7 pb-4 sm:pt-8 sm:pb-5",
                    selected ? "grow-[1.35]" : "grow",
                    disabled && !selected && "opacity-45",
                  )}
                >
                  {selected && (
                    <span className="absolute top-3 left-3 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-5" strokeWidth={3} />
                    </span>
                  )}
                  <TeaGlass tea={tea} steam={selected} className={compact ? "h-20" : "h-28 sm:h-32"} />
                  <span
                    className={cn(
                      "display whitespace-nowrap",
                      compact ? "text-xl" : "text-[1.75rem] sm:text-3xl",
                    )}
                  >
                    {CHOICE_LABEL[tea]}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={value === "none"}
        onClick={() => onChoose("none")}
        className={cn(
          "mt-2 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-lg font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default",
          value === "none"
            ? "bg-primary text-primary-foreground"
            : cn("bg-secondary", disabled ? "opacity-45" : "hover:bg-card"),
        )}
      >
        {value === "none" && <Check className="size-5" strokeWidth={3} />}
        Nothing today
      </button>
    </div>
  );
}

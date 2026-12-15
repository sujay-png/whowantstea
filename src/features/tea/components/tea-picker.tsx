"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHOICE_LABEL } from "../lib/format";
import type { Choice } from "../types";
import { TeaGlass } from "./tea-glass";

const TILE = {
  milk: "bg-milk text-milk-foreground",
  lime: "bg-lime text-lime-foreground",
} as const;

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
    <div role="group" aria-label="Choose a tea">
      <div className="flex gap-2">
        {(["milk", "lime"] as const).map((tea) => {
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
                tea === "milk" ? "rounded-l-[32px] rounded-r-lg" : "rounded-l-lg rounded-r-[32px]",
                compact ? "gap-2 px-3 pt-4 pb-4" : "gap-4 px-3 pt-8 pb-6 sm:pt-10",
                selected ? "grow-[1.5]" : "grow",
                disabled && !selected && "opacity-45",
              )}
            >
              {selected && (
                <span className="absolute top-3.5 left-3.5 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-5" strokeWidth={3} />
                </span>
              )}
              <TeaGlass tea={tea} steam={selected} className={compact ? "h-28" : "h-44 sm:h-52"} />
              <span className={cn("display", compact ? "text-2xl" : "text-[2rem] sm:text-4xl")}>
                {CHOICE_LABEL[tea]}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={value === "none"}
        onClick={() => onChoose("none")}
        className={cn(
          "mt-2 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-lg font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default",
          value === "none" ? "bg-primary text-primary-foreground" : cn("bg-secondary", disabled ? "opacity-45" : "hover:bg-card"),
        )}
      >
        {value === "none" && <Check className="size-5" strokeWidth={3} />}
        No tea today
      </button>
    </div>
  );
}

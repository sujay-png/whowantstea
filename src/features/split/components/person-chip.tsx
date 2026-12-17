import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Filled with a tick means in. Dashed means left out. */
export function PersonChip({ name, on, onToggle }: { name: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 text-left font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2",
        on
          ? "border-hill bg-hill pl-3 text-hill-foreground"
          : "border-dashed border-primary/45 text-muted-foreground hover:border-primary",
      )}
    >
      {on && <Check aria-hidden className="size-4 shrink-0" strokeWidth={3.5} />}
      {name}
    </button>
  );
}

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { Member } from "../types";

/** The phone's own list, so it opens big and scrolls easily. */
export function PersonSelect({
  id,
  members,
  value,
  onChange,
}: {
  id: string;
  members: Member[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-12 w-full min-w-0 cursor-pointer rounded-full border-2 border-input bg-card px-4 text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <option value="" disabled>
        Choose
      </option>
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}

/** An amount in rupees, with the number keypad on phones. */
export function RupeeInput({
  big,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { big?: boolean }) {
  return (
    <div className={cn("relative", className)}>
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-5 grid place-items-center",
          big ? "text-3xl font-semibold" : "text-lg",
        )}
      >
        ₹
      </span>
      <Input
        inputMode="decimal"
        autoComplete="off"
        className={cn("tabular-nums", big ? "h-16 pl-12 text-3xl font-semibold" : "pl-9")}
        {...props}
      />
    </div>
  );
}

/** An underlined text button for quick choices inside a form. */
export function QuickPick({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-11 cursor-pointer rounded-lg text-left font-semibold underline decoration-primary/35 decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

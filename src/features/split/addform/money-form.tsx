"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PersonChip } from "../components/person-chip";
import { parseAmount, rupees } from "../lib/money";
import type { Trip, TripAction } from "../types";
import { PersonSelect, QuickPick, RupeeInput } from "./fields";

type Props = { trip: Trip; onClose: () => void; act: (action: TripAction) => Promise<string | null> };

/** Money handed over outside of expenses: "everyone gave Sujay ₹2,000 before the trip". */
export function MoneyForm({ open, onClose, ...props }: Props & { open: boolean }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <Fields {...props} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function Fields({ trip, onClose, act }: Props) {
  const [to, setTo] = useState("");
  const [amountText, setAmountText] = useState("");
  const [from, setFrom] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const others = trip.members.filter((m) => m.id !== to);
  const givers = from.filter((id) => id !== to);
  const amount = parseAmount(amountText);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (!amount) return setError("Type the amount in rupees, like 2000.");
    if (!to) return setError("Choose who got the money.");
    if (givers.length === 0) return setError("Tap who gave the money.");
    setSaving(true);
    const problem = await act({ type: "addMoney", from: givers, to, amount });
    setSaving(false);
    if (problem) setError(problem);
    else onClose();
  }

  return (
    <form onSubmit={submit} noValidate onChange={() => setError(null)}>
      <DialogTitle>Money given</DialogTitle>
      <DialogDescription>For an advance, or when someone hands money to someone else.</DialogDescription>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="each" className="mb-2 block text-lg font-semibold">
            Amount each
          </label>
          <RupeeInput
            id="each"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <label htmlFor="got-by" className="mb-2 block text-lg font-semibold">
            Who got it?
          </label>
          <PersonSelect id="got-by" members={trip.members} value={to} onChange={setTo} />
        </div>
      </div>
      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">Who gave it?</legend>
        <div className="flex gap-x-5">
          <QuickPick onClick={() => setFrom(others.map((m) => m.id))}>Everyone</QuickPick>
          <QuickPick onClick={() => setFrom([])}>Clear all</QuickPick>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {others.map((m) => (
            <PersonChip
              key={m.id}
              name={m.name}
              on={from.includes(m.id)}
              onToggle={() => {
                setError(null);
                setFrom((now) => (now.includes(m.id) ? now.filter((id) => id !== m.id) : [...now, m.id]));
              }}
            />
          ))}
        </div>
      </fieldset>
      <p
        role={error ? "alert" : undefined}
        className={`mt-5 min-h-6 font-semibold ${error ? "text-destructive" : ""}`}
      >
        {error ?? (amount && givers.length > 0 ? `${rupees(amount * givers.length)} in total` : "")}
      </p>
      <Button type="submit" className="mt-2 w-full" aria-disabled={saving}>
        {saving ? "Saving" : "Save"}
      </Button>
    </form>
  );
}

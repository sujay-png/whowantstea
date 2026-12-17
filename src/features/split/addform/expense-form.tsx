"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PersonChip } from "../components/person-chip";
import { parseAmount, rupees } from "../lib/money";
import type { Expense, Trip, TripAction } from "../types";

const sameGroup = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** Groups used before ("Same as Beer"), so nobody has to tap the same people twice. */
function earlierGroups(trip: Trip, editing: Expense | null) {
  const groups: { title: string; ids: string[] }[] = [];
  for (const { id, title, sharedBy } of trip.expenses) {
    if (id === editing?.id || sharedBy.length < 2 || sharedBy.length === trip.members.length) continue;
    if (groups.some((g) => sameGroup(g.ids, sharedBy))) continue;
    groups.push({ title, ids: sharedBy });
  }
  return groups.slice(0, 5);
}

type Props = {
  trip: Trip;
  /** The expense to change, or null to add one. */
  expense: Expense | null;
  open: boolean;
  onClose: () => void;
  act: (action: TripAction) => Promise<string | null>;
};

export function ExpenseForm({ open, onClose, ...props }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="pb-0 sm:max-w-lg">
        <Fields {...props} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function Fields({ trip, expense, onClose, act }: Omit<Props, "open">) {
  const everyone = trip.members.map((m) => m.id);
  const [title, setTitle] = useState(expense?.title ?? "");
  const [amountText, setAmountText] = useState(expense ? String(expense.amount / 100) : "");
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? "");
  const [sharedBy, setSharedBy] = useState(expense?.sharedBy ?? everyone);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);

  const amount = parseAmount(amountText);
  const groups = earlierGroups(trip, expense);
  const quickPicks = [
    { label: "Everyone", ids: everyone },
    ...groups.map((g) => ({ label: `Same as ${g.title}`, ids: g.ids })),
    { label: "Clear all", ids: [] },
  ];

  function shareText() {
    if (sharedBy.length === 0) return "Tap the people who share this.";
    const who =
      sharedBy.length === everyone.length
        ? `all ${everyone.length}`
        : `${sharedBy.length} of ${everyone.length}`;
    if (!amount) return `Shared by ${who} people.`;
    const each = rupees(Math.round(amount / sharedBy.length));
    return sharedBy.length === 1
      ? `1 person takes the whole ${each}.`
      : `${each} each, shared by ${who} people.`;
  }

  async function save(addAnother: boolean) {
    if (saving) return;
    setSaved(null);
    if (!title.trim()) return setError("Type what it was for.");
    if (!amount) return setError("Type the amount in rupees, like 1250.");
    if (!paidBy) return setError("Choose who paid.");
    if (sharedBy.length === 0) return setError("Tap at least one person to share this.");
    setSaving(true);
    const problem = await act({ type: "saveExpense", id: expense?.id, title, amount, paidBy, sharedBy });
    setSaving(false);
    setError(problem);
    if (problem) return;
    if (!addAnother) return onClose();
    setSaved(`${title.trim()} saved. Add the next one.`);
    setTitle("");
    setAmountText("");
    setSharedBy(everyone);
    titleInput.current?.focus();
  }

  async function remove() {
    if (!expense || saving) return;
    setSaving(true);
    const problem = await act({ type: "deleteExpense", id: expense.id });
    setSaving(false);
    if (problem) setError(problem);
    else onClose();
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void save(false);
      }}
      onChange={() => setError(null)}
    >
      <DialogTitle>{expense ? "Change expense" : "Add expense"}</DialogTitle>
      <DialogDescription className={saved ? "font-semibold text-hill" : undefined} aria-live="polite">
        {saved ?? "Who paid, and who shares the cost?"}
      </DialogDescription>

      <label htmlFor="title" className="mt-5 mb-2 block text-lg font-semibold">
        What was it for?
      </label>
      <Input
        ref={titleInput}
        id="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={40}
        autoComplete="off"
        placeholder="Dinner, petrol, tickets"
      />

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="amount" className="mb-2 block text-lg font-semibold">
            Amount
          </label>
          <div className="relative">
            <span aria-hidden className="absolute inset-y-0 left-5 grid place-items-center text-lg">
              ₹
            </span>
            <Input
              id="amount"
              inputMode="decimal"
              className="pl-9 tabular-nums"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              autoComplete="off"
              placeholder="0"
            />
          </div>
        </div>
        <div>
          <label htmlFor="paid-by" className="mb-2 block text-lg font-semibold">
            Who paid?
          </label>
          <select
            id="paid-by"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="h-12 w-full cursor-pointer rounded-full border-2 border-input bg-card px-4 text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <option value="" disabled>
              Choose
            </option>
            {trip.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">Who shares this?</legend>
        <p className="text-muted-foreground">Tap a name to leave them out or put them back.</p>
        <div className="mt-1 flex flex-wrap gap-x-5">
          {quickPicks.map(({ label, ids }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setSharedBy(ids);
                setError(null);
              }}
              className="min-h-11 cursor-pointer rounded-lg font-semibold underline decoration-primary/35 decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {trip.members.map((m) => (
            <PersonChip
              key={m.id}
              name={m.name}
              on={sharedBy.includes(m.id)}
              onToggle={() => {
                setError(null);
                setSharedBy((now) => (now.includes(m.id) ? now.filter((id) => id !== m.id) : [...now, m.id]));
              }}
            />
          ))}
        </div>
      </fieldset>

      {expense && (
        <div className="mt-5">
          {confirmingDelete ? (
            <div className="flex items-center gap-2">
              <span className="grow font-semibold">Delete this expense?</span>
              <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)} type="button">
                Keep
              </Button>
              <Button
                size="sm"
                type="button"
                className="bg-destructive hover:bg-destructive/88"
                onClick={() => void remove()}
              >
                Delete
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="destructive"
              className="w-full"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete expense
            </Button>
          )}
        </div>
      )}

      {/* Stays in view, so the share per person updates where you can see it */}
      <div className="sticky bottom-0 -mx-6 mt-5 border-t-2 border-primary/10 bg-card px-6 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {error ? (
          <p role="alert" className="font-semibold text-destructive">
            {error}
          </p>
        ) : (
          <p aria-live="polite" className="font-semibold">
            {shareText()}
          </p>
        )}
        <div className="mt-3 flex gap-2">
          {!expense && (
            <Button type="button" variant="outline" className="flex-1 px-3" onClick={() => void save(true)}>
              Save, add more
            </Button>
          )}
          <Button type="submit" className="flex-1 px-3" aria-disabled={saving}>
            Save
          </Button>
        </div>
      </div>
    </form>
  );
}

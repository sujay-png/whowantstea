"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CategoryIcon } from "../components/category-icon";
import { PersonChip } from "../components/person-chip";
import { CATEGORIES, guessCategory, type Category } from "../lib/categories";
import { dayFromTime } from "../lib/format";
import { parseAmount, rupees, sharesOf, splitProblem } from "../lib/money";
import type { Expense, Trip, TripAction } from "../types";
import { PersonSelect, QuickPick, RupeeInput } from "./fields";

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
  const [pickedCategory, setPickedCategory] = useState<Category | null>(expense?.category ?? null);
  const [day, setDay] = useState(() => expense?.day ?? dayFromTime(Date.now()));
  // What was typed for people who pay a different amount, or null while everyone shares equally.
  const [exact, setExact] = useState<Record<string, string> | null>(() => {
    const typed = Object.entries(expense?.fixed ?? {}).map(([id, paise]) => [id, String(paise / 100)]);
    return typed.length ? Object.fromEntries(typed) : null;
  });
  const amountInput = useRef<HTMLInputElement>(null);
  const category = pickedCategory ?? guessCategory(title);

  const amount = parseAmount(amountText);
  const name = (id: string) => trip.members.find((m) => m.id === id)?.name;

  /** The exact amounts typed, and the name of anyone whose amount makes no sense. */
  const fixed: Record<string, number> = {};
  let unreadable: string | undefined;
  for (const id of sharedBy) {
    const text = exact?.[id]?.trim();
    if (!text) continue;
    const paise = parseAmount(text);
    if (paise) fixed[id] = paise;
    else unreadable ??= name(id);
  }
  const anyFixed = Object.keys(fixed).length > 0;
  const split = amount ? { amount, sharedBy, fixed } : null;
  const splitError = unreadable ? `Check the amount for ${unreadable}.` : split && splitProblem(split);
  const shares = split && !splitError ? sharesOf(split) : null;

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
    if (splitError) return splitError;
    if (anyFixed) {
      const equal = sharedBy.filter((id) => fixed[id] === undefined);
      if (equal.length === 0) return "The whole bill is given out.";
      const each = rupees(shares!.get(equal[equal.length - 1])!);
      return `${equal.length === 1 ? `${name(equal[0])} pays` : `The other ${equal.length} pay`} ${each}${equal.length === 1 ? "" : " each"}.`;
    }
    const each = rupees(Math.round(amount / sharedBy.length));
    return sharedBy.length === 1
      ? `1 person takes the whole ${each}.`
      : `${each} each, shared by ${who} people.`;
  }

  async function save(addAnother: boolean) {
    if (saving) return;
    setSaved(null);
    if (!amount) return setError("Type the amount in rupees, like 1250.");
    if (!title.trim()) return setError("Type what it was for.");
    if (!paidBy) return setError("Choose who paid.");
    if (!day) return setError("Choose the day.");
    if (splitError) return setError(splitError);
    setSaving(true);
    const problem = await act({
      type: "saveExpense",
      id: expense?.id,
      title,
      amount,
      paidBy,
      sharedBy,
      fixed,
      category,
      day,
    });
    setSaving(false);
    setError(problem);
    if (problem) return;
    if (!addAnother) return onClose();
    setSaved(`${title.trim()} saved. Add the next one.`);
    setTitle("");
    setAmountText("");
    setSharedBy(everyone);
    setPickedCategory(null);
    setExact(null);
    amountInput.current?.focus();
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

      <label htmlFor="amount" className="mt-5 mb-2 block text-lg font-semibold">
        How much?
      </label>
      <RupeeInput
        big
        ref={amountInput}
        id="amount"
        value={amountText}
        onChange={(e) => setAmountText(e.target.value)}
        placeholder="0"
      />

      <div className="mt-5 mb-2 flex items-center justify-between gap-3">
        <label htmlFor="title" className="text-lg font-semibold">
          What was it for?
        </label>
        <span className="relative flex h-9 items-center gap-1.5 rounded-full bg-hill pl-3 text-hill-foreground focus-within:ring-3 focus-within:ring-ring/40">
          <CategoryIcon category={category} className="size-4 shrink-0" />
          <select
            aria-label="Type of expense"
            value={category}
            onChange={(e) => setPickedCategory(e.target.value as Category)}
            className="h-full cursor-pointer rounded-full bg-transparent pr-2 font-semibold outline-none [&>option]:text-foreground"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </span>
      </div>
      <Input
        id="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={40}
        autoComplete="off"
        placeholder="Dinner, petrol, tickets"
      />

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <label htmlFor="paid-by" className="mb-2 block text-lg font-semibold">
            Who paid?
          </label>
          <PersonSelect id="paid-by" members={trip.members} value={paidBy} onChange={setPaidBy} />
        </div>
        <div className="min-w-0">
          <label htmlFor="day" className="mb-2 block text-lg font-semibold">
            When?
          </label>
          <Input
            id="day"
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="appearance-none px-3.5 text-base min-[370px]:px-4 min-[370px]:text-lg"
          />
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">Who shares this?</legend>
        <p className="text-muted-foreground">Tap a name to leave them out or put them back.</p>
        <div className="mt-1 flex flex-wrap gap-x-5">
          {quickPicks.map(({ label, ids }) => (
            <QuickPick
              key={label}
              onClick={() => {
                setSharedBy(ids);
                setError(null);
              }}
            >
              {label}
            </QuickPick>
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

        {sharedBy.length > 1 && (
          <QuickPick className="mt-2" onClick={() => setExact((now) => (now ? null : {}))}>
            {exact ? "Share it equally instead" : "Someone pays a different amount"}
          </QuickPick>
        )}
        {exact && (
          <div className="mt-1">
            <p className="text-muted-foreground">
              Type only the amounts that are different. The others share what is left.
            </p>
            <ul className="mt-2 divide-y divide-primary/15">
              {sharedBy.map((id) => (
                <li key={id} className="flex items-center justify-between gap-4 py-1.5">
                  <label htmlFor={`exact-${id}`} className="min-w-0 text-lg break-words">
                    {name(id)}
                  </label>
                  <RupeeInput
                    id={`exact-${id}`}
                    className="w-36 shrink-0"
                    value={exact[id] ?? ""}
                    onChange={(e) => setExact((now) => ({ ...now, [id]: e.target.value }))}
                    placeholder={shares ? String(shares.get(id)! / 100) : "0"}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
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
            {saving ? "Saving" : "Save"}
          </Button>
        </div>
      </div>
    </form>
  );
}

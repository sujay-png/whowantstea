import type { Expense, Transfer, Trip } from "../types";
import type { Category } from "./categories";

/** "1,250" or "99.50" to paise, or null when it isn't an amount. */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[₹,\s]/g, "");
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(clean)) return null;
  const paise = Math.round(Number(clean) * 100);
  return paise > 0 ? paise : null;
}

/** ₹1,250, with paise only when there are some. */
export function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

type Split = Pick<Expense, "amount" | "sharedBy" | "fixed">;

/** What is left for the people who share equally, after the exact amounts. */
function equalPart({ amount, sharedBy, fixed }: Split) {
  const typed = sharedBy.reduce((sum, id) => sum + (fixed[id] ?? 0), 0);
  return { left: amount - typed, people: sharedBy.filter((id) => fixed[id] === undefined) };
}

/** Why this bill can't be divided as asked, or null when it can. */
export function splitProblem(split: Split): string | null {
  if (split.sharedBy.length === 0) return "Tap at least one person to share this.";
  const { left, people } = equalPart(split);
  if (left < 0) return `The amounts you typed are ${rupees(-left)} more than the bill.`;
  if (people.length === 0) return left > 0 ? `${rupees(left)} of the bill isn't given to anyone yet.` : null;
  if (left < people.length && people.length < split.sharedBy.length) {
    return "Nothing is left for the others. Leave them out, or lower an amount.";
  }
  return null;
}

/** Shares that add up to exactly the amount: spare paise go to the first few people. */
export function sharesOf(split: Split): Map<string, number> {
  const { left, people } = equalPart(split);
  const base = Math.floor(left / people.length);
  const spare = left % people.length;
  return new Map(
    split.sharedBy.map((id) => [id, split.fixed[id] ?? base + (people.indexOf(id) < spare ? 1 : 0)]),
  );
}

export type Totals = { paid: number; share: number };

/** What each person paid for, and what their own share of everything comes to. */
export function totalsOf(trip: Trip): Map<string, Totals> {
  const totals = new Map(trip.members.map((m) => [m.id, { paid: 0, share: 0 }]));
  for (const expense of trip.expenses) {
    totals.get(expense.paidBy)!.paid += expense.amount;
    for (const [id, share] of sharesOf(expense)) totals.get(id)!.share += share;
  }
  return totals;
}

/**
 * Each person's balance from expenses, to the nearest rupee: plus means they get money back.
 * Rounded so that the balances still add up to zero.
 */
function roundedBalances(trip: Trip): Map<string, number> {
  const exact = [...totalsOf(trip)].map(([id, { paid, share }]) => ({ id, net: paid - share }));
  const rounded = new Map(exact.map(({ id, net }) => [id, Math.floor(net / 100) * 100]));
  let missing = -[...rounded.values()].reduce((sum, n) => sum + n, 0) / 100;
  const closestToNextRupee = exact.sort(
    (a, b) => b.net - rounded.get(b.id)! - (a.net - rounded.get(a.id)!) || (a.id < b.id ? -1 : 1),
  );
  for (const { id } of closestToNextRupee) {
    if (missing <= 0) break;
    rounded.set(id, rounded.get(id)! + 100);
    missing--;
  }
  return rounded;
}

/** Where everyone stands after some payments; by default, all of those made. */
export function balancesOf(trip: Trip, payments = trip.payments): Map<string, number> {
  const balances = roundedBalances(trip);
  for (const { from, to, amount } of payments) {
    balances.set(from, balances.get(from)! + amount);
    balances.set(to, balances.get(to)! - amount);
  }
  return balances;
}

/** The biggest payer pays the biggest receiver until everyone is at zero. At most people - 1 payments. */
function planTransfers(balances: Map<string, number>): Transfer[] {
  const left = [...balances].map(([id, net]) => ({ id, net }));
  const transfers: Transfer[] = [];
  for (;;) {
    left.sort((a, b) => a.net - b.net || (a.id < b.id ? -1 : 1));
    const payer = left[0];
    const receiver = left[left.length - 1];
    if (!payer || payer.net >= 0) return transfers;
    const amount = Math.min(-payer.net, receiver.net);
    transfers.push({ from: payer.id, to: receiver.id, amount });
    payer.net += amount;
    receiver.net -= amount;
  }
}

/**
 * Who still has to pay whom.
 *
 * Ticking one payment off must not reshuffle the others, because people have already been told.
 * So find the plan the latest payments were made from, and cross those off it. Payments from before
 * the expenses last changed don't fit that plan; they only count towards where everyone stands.
 */
export function transfersOf(trip: Trip): Transfer[] {
  for (let earlier = 0; ; earlier++) {
    const plan = planTransfers(balancesOf(trip, trip.payments.slice(0, earlier)));
    const fits = trip.payments.slice(earlier).every((paid) => {
      const i = plan.findIndex((t) => t.from === paid.from && t.to === paid.to && t.amount === paid.amount);
      if (i !== -1) plan.splice(i, 1);
      return i !== -1;
    });
    if (fits) return plan; // always true by the time every payment is an earlier one
  }
}

export const totalSpent = (trip: Trip) => trip.expenses.reduce((sum, e) => sum + e.amount, 0);

/** Spending per category, biggest first. */
export function categoryTotals(trip: Trip) {
  const totals = new Map<Category, number>();
  for (const { category, amount } of trip.expenses)
    totals.set(category, (totals.get(category) ?? 0) + amount);
  return [...totals].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

/** Money handed over minus money received, outside of expenses. */
export function givenBy(trip: Trip, id: string) {
  return trip.payments.reduce(
    (sum, p) => sum + (p.from === id ? p.amount : 0) - (p.to === id ? p.amount : 0),
    0,
  );
}

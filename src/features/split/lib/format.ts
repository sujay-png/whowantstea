import type { Expense, Trip } from "../types";
import { categoryLabel } from "./categories";
import { categoryTotals, rupees, totalSpent, totalsOf, transfersOf } from "./money";

const TIME_ZONE = "Asia/Kolkata";

/** en-CA formats as YYYY-MM-DD. */
export const dayFromTime = (time: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(time);

export const isDay = (value: unknown): value is string =>
  typeof value === "string" && /^20\d\d-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value));

const asDate = (day: string) => new Date(`${day}T00:00:00Z`);

/** Thursday, 17 December */
export const longDay = (day: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(asDate(day));

/** 17 Dec */
export const shortDay = (day: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(asDate(day));

export function balanceText(balance: number) {
  if (balance > 0) return `gets ${rupees(balance)}`;
  if (balance < 0) return `pays ${rupees(-balance)}`;
  return "settled";
}

export const peopleText = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

export const openWhatsApp = (text: string) =>
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");

export const nameIn = (trip: Trip) => {
  const names = new Map(trip.members.map((m) => [m.id, m.name]));
  return (id: string) => names.get(id) ?? "Someone";
};

export function sharedByText(expense: Expense, trip: Trip) {
  const { length } = expense.sharedBy;
  if (length === trip.members.length) return "everyone";
  if (length <= 3) return new Intl.ListFormat("en-IN").format(expense.sharedBy.map(nameIn(trip)));
  return `${length} of ${trip.members.length} people`;
}

function settleLines(trip: Trip) {
  const name = nameIn(trip);
  const lines = transfersOf(trip).map((t) => `${name(t.from)} pays ${name(t.to)} ${rupees(t.amount)}`);
  return lines.length ? lines : ["Everyone is settled up."];
}

export function settleUpMessage(trip: Trip, link: string) {
  return [`*${trip.name}*`, "", ...settleLines(trip), "", `See the details: ${link}`].join("\n");
}

export function summaryMessage(trip: Trip, link: string) {
  const totals = totalsOf(trip);
  return [
    `*${trip.name}*`,
    `${rupees(totalSpent(trip))} spent by ${peopleText(trip.members.length)}`,
    "",
    "*Where the money went*",
    ...categoryTotals(trip).map((c) => `${categoryLabel(c.category)}: ${rupees(c.amount)}`),
    "",
    "*Each person's share*",
    ...trip.members.map((m) => `${m.name}: ${rupees(totals.get(m.id)!.share)}`),
    "",
    "*Who pays whom*",
    ...settleLines(trip),
    "",
    `See the details: ${link}`,
  ].join("\n");
}

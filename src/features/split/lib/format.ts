import type { Expense, Trip } from "../types";
import { rupees, transfersOf } from "./money";

const DAY = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata",
});

export const dayOf = (time: number) => DAY.format(time);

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

export function settleUpMessage(trip: Trip, link: string) {
  const name = nameIn(trip);
  const lines = transfersOf(trip).map((t) => `${name(t.from)} pays ${name(t.to)} ${rupees(t.amount)}`);
  return [
    `*${trip.name}*`,
    "",
    ...(lines.length ? lines : ["Everyone is settled up."]),
    "",
    `See the details: ${link}`,
  ].join("\n");
}

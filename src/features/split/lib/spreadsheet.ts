import type { Trip } from "../types";
import { categoryLabel } from "./categories";
import { balancesOf, givenBy, sharesOf, totalsOf } from "./money";

function cell(value: string | number) {
  if (typeof value === "number") return (value / 100).toFixed(2);
  // A leading =, +, - or @ would run as a formula in Excel.
  const text = /^[=+\-@\t]/.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

/** One row per expense, one column per person, then everyone's totals. */
export function tripSpreadsheet(trip: Trip) {
  const name = new Map(trip.members.map((m) => [m.id, m.name]));
  const totals = totalsOf(trip);
  const balances = balancesOf(trip);
  const perPerson = (label: string, value: (id: string) => number) => [
    "",
    label,
    "",
    "",
    "",
    ...trip.members.map((m) => value(m.id)),
  ];
  const rows: (string | number)[][] = [
    ["Date", "Expense", "Type", "Paid by", "Amount", ...trip.members.map((m) => m.name)],
    ...[...trip.expenses].reverse().map((e) => {
      const shares = sharesOf(e);
      return [
        e.day,
        e.title,
        categoryLabel(e.category),
        name.get(e.paidBy)!,
        e.amount,
        ...trip.members.map((m) => shares.get(m.id) ?? ""),
      ];
    }),
    [],
    perPerson("Total share", (id) => totals.get(id)!.share),
    perPerson("Paid for expenses", (id) => totals.get(id)!.paid),
    perPerson("Money given, less money got", (id) => givenBy(trip, id)),
    perPerson("Gets (+) or pays (-)", (id) => balances.get(id)!),
  ];
  // The first character tells Excel the file is UTF-8, so every name shows correctly.
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

"use client";

import { Download, FileText, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoryLabel } from "../lib/categories";
import { balanceText, nameIn, openWhatsApp, sharedByText, shortDay, summaryMessage } from "../lib/format";
import { balancesOf, categoryTotals, givenBy, rupees, totalSpent, totalsOf, transfersOf } from "../lib/money";
import { tripSpreadsheet } from "../lib/spreadsheet";
import type { Trip } from "../types";
import { CategoryIcon } from "./category-icon";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 print:mt-7">
      <h2 className="display mb-3 break-after-avoid text-3xl print:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

const CELL = "py-2 pl-3 text-right tabular-nums";

/** Everything about the trip on one page. It prints as a clean PDF. */
export function TripSummary({ trip }: { trip: Trip }) {
  if (trip.expenses.length === 0) {
    return <p className="text-lg">Once there are expenses, the whole trip is summed up here.</p>;
  }

  const name = nameIn(trip);
  const total = totalSpent(trip);
  const totals = totalsOf(trip);
  const balances = balancesOf(trip);
  const categories = categoryTotals(trip);
  const transfers = transfersOf(trip);
  const anyGiven = trip.payments.length > 0;
  const firstDay = trip.expenses[trip.expenses.length - 1].day;
  const lastDay = trip.expenses[0].day;

  function savePdf() {
    // The page title becomes the file name.
    const before = document.title;
    document.title = `${trip.name} summary`;
    window.print();
    document.title = before;
  }

  function saveSpreadsheet() {
    const url = URL.createObjectURL(new Blob([tripSpreadsheet(trip)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${trip.name} expenses.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-3 print:hidden">
        <Button className="px-3" onClick={() => openWhatsApp(summaryMessage(trip, window.location.href))}>
          <MessageCircle aria-hidden />
          Send on WhatsApp
        </Button>
        <Button variant="outline" className="px-3" onClick={savePdf}>
          <FileText aria-hidden />
          Save as PDF
        </Button>
        <Button variant="outline" className="px-3" onClick={saveSpreadsheet}>
          <Download aria-hidden />
          Open in Excel
        </Button>
      </div>

      <p className="mt-7 text-lg print:mt-4">
        {trip.expenses.length} {trip.expenses.length === 1 ? "expense" : "expenses"}{" "}
        {firstDay === lastDay
          ? `on ${shortDay(firstDay)}`
          : `from ${shortDay(firstDay)} to ${shortDay(lastDay)}`}
        . That is about {rupees(Math.round(total / trip.members.length / 100) * 100)} a person on average.
      </p>

      <Section title="Where the money went">
        <ul className="flex flex-col gap-3.5">
          {categories.map(({ category, amount }) => (
            <li key={category} className="break-inside-avoid">
              <p className="flex items-center gap-2 text-lg">
                <CategoryIcon category={category} className="size-5 shrink-0" />
                <span className="grow font-semibold">{categoryLabel(category)}</span>
                <span className="text-muted-foreground tabular-nums">
                  {amount / total < 0.01 ? "under 1" : Math.round((amount / total) * 100)}%
                </span>
                <span className="min-w-20 text-right font-semibold tabular-nums">{rupees(amount)}</span>
              </p>
              <div aria-hidden className="mt-1 h-3">
                <div
                  className="h-full min-w-1 rounded-r-sm bg-hill-mid [print-color-adjust:exact]"
                  style={{ width: `${(amount / categories[0].amount) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Who pays whom">
        {transfers.length === 0 ? (
          <p className="text-lg">Everyone is settled up.</p>
        ) : (
          <ul className="divide-y divide-primary/15 text-lg">
            {transfers.map((t) => (
              <li key={`${t.from}-${t.to}`} className="flex break-inside-avoid justify-between gap-4 py-2">
                <span className="min-w-0 break-words">
                  {name(t.from)} pays {name(t.to)}
                </span>
                <span className="font-semibold tabular-nums">{rupees(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Each person">
        <div className="overflow-x-auto">
          <table className="w-full text-[0.95rem]">
            <thead>
              <tr className="border-b-2 border-primary text-left">
                <th scope="col" className="py-2">
                  Name
                </th>
                <th scope="col" className={CELL}>
                  Share
                </th>
                <th scope="col" className={CELL}>
                  Paid
                </th>
                {anyGiven && (
                  <th scope="col" className={CELL}>
                    Gave
                  </th>
                )}
                <th scope="col" className={CELL}>
                  Now
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/15">
              {trip.members.map((m) => (
                <tr key={m.id} className="break-inside-avoid">
                  <th scope="row" className="py-2 text-left font-semibold">
                    {m.name}
                  </th>
                  <td className={CELL}>{rupees(Math.round(totals.get(m.id)!.share / 100) * 100)}</td>
                  <td className={CELL}>{rupees(Math.round(totals.get(m.id)!.paid / 100) * 100)}</td>
                  {anyGiven && <td className={CELL}>{rupees(givenBy(trip, m.id))}</td>}
                  <td className={`${CELL} font-semibold whitespace-nowrap`}>
                    {balanceText(balances.get(m.id)!)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {anyGiven && (
          <p className="mt-2 text-muted-foreground">
            Gave is money handed to others. A minus means they got money.
          </p>
        )}
      </Section>

      <Section title="Every expense">
        <ul className="divide-y divide-primary/15">
          {[...trip.expenses].reverse().map((e) => (
            <li key={e.id} className="flex break-inside-avoid gap-3 py-2">
              <span className="w-14 shrink-0 text-muted-foreground">{shortDay(e.day)}</span>
              <span className="min-w-0 grow">
                <span className="block leading-snug font-semibold break-words">{e.title}</span>
                <span className="block leading-snug text-muted-foreground">
                  {name(e.paidBy)} paid for {sharedByText(e, trip)}
                </span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{rupees(e.amount)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t-2 border-primary pt-2 text-lg font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{rupees(total)}</span>
        </p>
      </Section>
    </div>
  );
}

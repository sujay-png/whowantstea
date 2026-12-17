"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categoryLabel } from "../lib/categories";
import { longDay, nameIn, sharedByText } from "../lib/format";
import { rupees } from "../lib/money";
import type { Expense, Trip } from "../types";
import { CategoryIcon } from "./category-icon";

const SEARCH_FROM = 6; // fewer than this fit on one screen

export function ExpenseList({
  trip,
  admin,
  onOpen,
  onGoToPeople,
}: {
  trip: Trip;
  admin: boolean;
  onOpen: (expense: Expense) => void;
  onGoToPeople: () => void;
}) {
  const [search, setSearch] = useState("");

  if (trip.expenses.length === 0) {
    if (!admin) return <p className="text-lg">No expenses yet. They show up here as the admin adds them.</p>;
    if (trip.members.length > 0) return <p className="text-lg">Add the first thing someone paid for.</p>;
    return (
      <div>
        <p className="text-lg">First add everyone who is on the trip.</p>
        <Button className="mt-4" onClick={onGoToPeople}>
          Add people
        </Button>
      </div>
    );
  }

  const name = nameIn(trip);
  const words = search.toLowerCase().trim();
  const found = trip.expenses.filter((e) =>
    `${e.title} ${name(e.paidBy)} ${categoryLabel(e.category)}`.toLowerCase().includes(words),
  );
  const days = new Map<string, Expense[]>();
  for (const expense of found) days.set(expense.day, [...(days.get(expense.day) ?? []), expense]);
  const sum = (expenses: Expense[]) => rupees(expenses.reduce((total, e) => total + e.amount, 0));

  return (
    <div>
      {trip.expenses.length >= SEARCH_FROM && (
        <div className="relative mb-6">
          <Search aria-hidden className="absolute top-3.5 left-4 size-5 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search expenses"
            placeholder="Search by name, person or type"
            className="pl-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {words && (
            <p aria-live="polite" className="mt-3 font-semibold">
              {found.length === 0 ? "Nothing matches." : `${found.length} found, ${sum(found)} in total`}
            </p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-7">
        {[...days].map(([day, expenses]) => (
          <section key={day}>
            <h2 className="flex justify-between gap-4 font-semibold text-muted-foreground">
              <span>{longDay(day)}</span>
              {expenses.length > 1 && <span className="tabular-nums">{sum(expenses)}</span>}
            </h2>
            <ul className="divide-y-2 divide-primary/10">
              {expenses.map((expense) => (
                <li key={expense.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(expense)}
                    className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl py-3.5 text-left outline-none hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-hill text-hill-foreground">
                      <CategoryIcon category={expense.category} className="size-5" />
                    </span>
                    <span className="min-w-0 grow">
                      <span className="block text-xl leading-tight font-semibold break-words">
                        {expense.title}
                      </span>
                      <span className="block leading-snug text-muted-foreground">
                        {name(expense.paidBy)} paid for {sharedByText(expense, trip)}
                      </span>
                    </span>
                    <span className="shrink-0 text-xl font-semibold tabular-nums">
                      {rupees(expense.amount)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

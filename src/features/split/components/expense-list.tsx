import { Button } from "@/components/ui/button";
import { dayOf, nameIn, sharedByText } from "../lib/format";
import { rupees } from "../lib/money";
import type { Expense, Trip } from "../types";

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
  const days = new Map<string, Expense[]>();
  for (const expense of trip.expenses) {
    const day = dayOf(expense.createdAt);
    days.set(day, [...(days.get(day) ?? []), expense]);
  }

  return (
    <div className="flex flex-col gap-7">
      {[...days].map(([day, expenses]) => (
        <section key={day}>
          <h2 className="font-semibold text-muted-foreground">{day}</h2>
          <ul className="divide-y-2 divide-primary/10">
            {expenses.map((expense) => (
              <li key={expense.id}>
                <button
                  type="button"
                  onClick={() => onOpen(expense)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl py-3.5 text-left outline-none hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <span className="min-w-0">
                    <span className="block text-xl leading-tight font-semibold break-words">
                      {expense.title}
                    </span>
                    <span className="block text-muted-foreground">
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
  );
}

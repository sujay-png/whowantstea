import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { longDay, nameIn } from "../lib/format";
import { rupees, sharesOf } from "../lib/money";
import type { Expense, Trip } from "../types";

/** What everyone but the admin sees when they tap an expense. */
export function ExpenseDetails({
  trip,
  expense,
  onClose,
}: {
  trip: Trip;
  expense: Expense | null;
  onClose: () => void;
}) {
  const name = nameIn(trip);
  return (
    <Dialog open={expense !== null} onOpenChange={(open) => !open && onClose()}>
      {expense && (
        <DialogContent>
          <DialogTitle className="break-words">{expense.title}</DialogTitle>
          <DialogDescription>
            {name(expense.paidBy)} paid {rupees(expense.amount)} on {longDay(expense.day)}. Each share:
          </DialogDescription>
          <ul className="mt-4 divide-y divide-primary/15">
            {[...sharesOf(expense)].map(([id, share]) => (
              <li key={id} className="flex justify-between gap-4 py-2.5 text-lg">
                <span className="min-w-0 break-words">{name(id)}</span>
                <span className="tabular-nums">{rupees(share)}</span>
              </li>
            ))}
          </ul>
        </DialogContent>
      )}
    </Dialog>
  );
}

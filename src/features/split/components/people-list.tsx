"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { balancesOf, rupees, sharesOf, totalsOf } from "../lib/money";
import { NameForm } from "../addform/name-form";
import { balanceText, nameIn } from "../lib/format";
import type { Member, Trip, TripAction } from "../types";

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <li className={`flex justify-between gap-4 py-2 text-lg ${strong ? "font-semibold" : ""}`}>
      <span className="min-w-0 break-words">{label}</span>
      <span className="shrink-0 tabular-nums">{value}</span>
    </li>
  );
}

/** Everyone's total. Tapping a name shows exactly how it was worked out. */
export function PeopleList({
  trip,
  admin,
  act,
}: {
  trip: Trip;
  admin: boolean;
  act: (action: TripAction) => Promise<string | null>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const totals = totalsOf(trip);
  const balances = balancesOf(trip);
  const name = nameIn(trip);
  const person = trip.members.find((m) => m.id === openId) ?? null;

  function open(member: Member | null) {
    setOpenId(member?.id ?? null);
    setProblem(null);
  }

  if (trip.members.length === 0) return admin ? null : <p className="text-lg">Nobody has been added yet.</p>;

  return (
    <>
      <ul className="divide-y-2 divide-primary/10">
        {trip.members.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => open(m)}
              className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-xl py-2 text-left outline-none hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="min-w-0 text-xl font-semibold break-words">{m.name}</span>
              {(trip.expenses.length > 0 || trip.payments.length > 0) && (
                <span className="shrink-0 text-lg tabular-nums">{balanceText(balances.get(m.id)!)}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={person !== null} onOpenChange={(next) => !next && open(null)}>
        {person && (
          <DialogContent>
            <DialogTitle className="break-words">{person.name}</DialogTitle>
            <DialogDescription>
              {trip.expenses.length === 0 ? "No expenses yet." : "Their share of each expense:"}
            </DialogDescription>
            {trip.expenses.length > 0 && (
              <>
                <ul className="mt-3 divide-y divide-primary/15">
                  {trip.expenses.map((e) => {
                    const share = sharesOf(e).get(person.id);
                    return share === undefined ? null : (
                      <Row key={e.id} label={e.title} value={rupees(share)} />
                    );
                  })}
                </ul>
                <ul className="mt-3 border-t-2 border-primary pt-2">
                  <Row label="Total share" value={rupees(totals.get(person.id)!.share)} strong />
                  <Row label="Paid for expenses" value={rupees(totals.get(person.id)!.paid)} />
                  {trip.payments
                    .filter((p) => p.from === person.id || p.to === person.id)
                    .map((p) => (
                      <Row
                        key={p.id}
                        label={p.from === person.id ? `Gave ${name(p.to)}` : `Got from ${name(p.from)}`}
                        value={rupees(p.amount)}
                      />
                    ))}
                </ul>
                <p className="display mt-3 text-3xl">
                  {person.name}{" "}
                  {balances.get(person.id) === 0 ? "is settled up" : balanceText(balances.get(person.id)!)}
                </p>
              </>
            )}
            {problem && (
              <p role="alert" className="mt-4 font-medium text-destructive">
                {problem}
              </p>
            )}
            {admin && (
              <NameForm
                key={person.id}
                label="Change name"
                name={person.name}
                maxLength={20}
                onSave={(next) => act({ type: "renamePerson", id: person.id, name: next })}
              />
            )}
            {admin && (
              <Button
                variant="destructive"
                className="mt-3 w-full"
                onClick={async () => {
                  const failed = await act({ type: "removePerson", id: person.id });
                  if (failed) setProblem(failed);
                  else open(null);
                }}
              >
                Remove from trip
              </Button>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

"use client";

import { Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { nameIn, settleUpMessage } from "../lib/format";
import { rupees, transfersOf } from "../lib/money";
import type { Trip, TripAction } from "../types";

export function SettleUp({
  trip,
  admin,
  act,
}: {
  trip: Trip;
  admin: boolean;
  act: (action: TripAction) => Promise<void>;
}) {
  const name = nameIn(trip);
  const transfers = transfersOf(trip);

  if (trip.expenses.length === 0) {
    return <p className="text-lg">Once there are expenses, this shows who pays whom.</p>;
  }

  function share() {
    const text = settleUpMessage(trip, window.location.href);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <div>
      {transfers.length === 0 ? (
        <p className="display text-4xl">Everyone is settled up</p>
      ) : (
        <>
          <ul className="divide-y-2 divide-primary/10">
            {transfers.map((t) => (
              <li
                key={`${t.from}-${t.to}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 first:pt-0"
              >
                <p className="min-w-0 text-xl leading-snug break-words">
                  <strong className="font-semibold">{name(t.from)}</strong> pays{" "}
                  <strong className="font-semibold">{name(t.to)}</strong>
                  <span className="display mt-1 block text-4xl tabular-nums">{rupees(t.amount)}</span>
                </p>
                {admin && (
                  <Button variant="outline" size="sm" onClick={() => void act({ type: "markPaid", ...t })}>
                    Mark paid
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <Button className="mt-4 w-full" onClick={share}>
            <MessageCircle aria-hidden />
            Send this list on WhatsApp
          </Button>
          <p className="mt-3 text-muted-foreground">
            This is the final amount after everything each person paid, to the nearest rupee.
          </p>
        </>
      )}

      {trip.payments.length > 0 && (
        <section className="mt-9">
          <h2 className="text-lg font-semibold">Already paid</h2>
          <ul className="mt-1 divide-y divide-primary/15">
            {trip.payments.map((p) => (
              <li key={p.id} className="flex min-h-14 items-center gap-3 py-1">
                <Check aria-hidden className="size-5 shrink-0 text-hill-mid" strokeWidth={3} />
                <span className="min-w-0 grow break-words">
                  {name(p.from)} paid {name(p.to)} {rupees(p.amount)}
                </span>
                {admin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Undo: ${name(p.from)} paid ${name(p.to)}`}
                    onClick={() => void act({ type: "undoPaid", id: p.id })}
                  >
                    Undo
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

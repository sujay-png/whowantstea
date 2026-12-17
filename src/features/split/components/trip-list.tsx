"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageFooter } from "@/components/layout/page-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { callApi, useLive } from "@/lib/use-live";
import { rupees } from "../lib/money";
import type { TripsAction, TripsState } from "../types";
import { SplitLoading } from "./split-loading";
import { TripHeader } from "./trip-header";

function NewTripForm({ first }: { first: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const { id } = await callApi<{ id: string }>("/api/split", { method: "POST", body: { name } });
      router.push(`/split/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className={first ? "" : "mt-8"}>
      <label htmlFor="trip-name" className="mb-2 block text-lg font-semibold">
        {first ? "Name your trip" : "Start another trip"}
      </label>
      <div className="flex gap-2">
        <Input
          id="trip-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          maxLength={40}
          autoComplete="off"
          placeholder={first ? "Wayanad trip" : "Trip name"}
          aria-invalid={error !== null}
          aria-describedby={error ? "trip-error" : undefined}
        />
        <Button type="submit" aria-disabled={saving}>
          Start
        </Button>
      </div>
      {error && (
        <p id="trip-error" role="alert" className="mt-2 font-medium text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

export function TripList() {
  const { state, error, refresh } = useLive<TripsState, TripsAction>("/api/split");
  if (!state) return <SplitLoading error={error} />;

  return (
    <main className="flex min-h-dvh flex-col">
      <TripHeader title="Trip split">
        <p className="mt-2 text-lg">Add what was spent. See who pays whom.</p>
      </TripHeader>
      <div className="h-5 bg-hill" />
      <div className="grow bg-paper">
        <div className="mx-auto flex h-full w-full max-w-3xl flex-col px-5 pt-7 pb-6 sm:px-8">
          {state.trips.length > 0 && (
            <ul className="divide-y-2 divide-primary/10">
              {state.trips.map((trip) => (
                <li key={trip.id}>
                  <Link
                    href={`/split/${trip.id}`}
                    className="flex items-center justify-between gap-4 rounded-xl py-4 outline-none hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="display block text-3xl break-words">{trip.name}</span>
                      <span className="text-muted-foreground">
                        {trip.people} {trip.people === 1 ? "person" : "people"}
                      </span>
                    </span>
                    <span className="shrink-0 text-xl font-semibold tabular-nums">{rupees(trip.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {state.admin && <NewTripForm first={state.trips.length === 0} />}
          {!state.admin && state.trips.length === 0 && (
            <p className="max-w-[38ch] text-lg">No trips yet. Sign in as admin to start one.</p>
          )}
          <PageFooter admin={state.admin} onAdminChange={refresh} className="mt-auto pt-12" />
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonChip } from "../components/person-chip";
import type { Trip, TripAction } from "../types";

/** Tap office names, type others, add them all in one go. */
export function PeopleForm({
  trip,
  officeNames,
  act,
}: {
  trip: Trip;
  officeNames: string[];
  act: (action: TripAction) => Promise<string | null>;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const onTrip = new Set(trip.members.map((m) => m.name.toLowerCase()));
  const offered = officeNames.filter((name) => !onTrip.has(name.toLowerCase()));
  const typedNames = typed
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean);
  const names = [...picked.filter((name) => offered.includes(name)), ...typedNames];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (names.length === 0) return setError("Choose or type a name first.");
    setSaving(true);
    const problem = await act({ type: "addPeople", names });
    setSaving(false);
    setError(problem);
    if (!problem) {
      setPicked([]);
      setTyped("");
    }
  }

  return (
    <form onSubmit={submit} noValidate className={trip.members.length > 0 ? "mt-9" : ""}>
      {offered.length > 0 && (
        <fieldset className="mb-5">
          <legend className="mb-2 text-lg font-semibold">
            {trip.members.length > 0 ? "Who else is on the trip?" : "Who is on the trip?"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {offered.map((name) => (
              <PersonChip
                key={name}
                name={name}
                on={picked.includes(name)}
                onToggle={() => {
                  setError(null);
                  setPicked((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
                }}
              />
            ))}
          </div>
        </fieldset>
      )}
      <label htmlFor="new-names" className="mb-2 block text-lg font-semibold">
        {offered.length > 0 ? "Anyone else?" : "Add people"}
      </label>
      <Input
        id="new-names"
        value={typed}
        onChange={(e) => {
          setTyped(e.target.value);
          setError(null);
        }}
        autoComplete="off"
        placeholder="Names, with commas between"
        aria-invalid={error !== null}
        aria-describedby={error ? "names-error" : undefined}
      />
      {error && (
        <p id="names-error" role="alert" className="mt-2 font-medium text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="mt-3 w-full" aria-disabled={saving}>
        {names.length === 0
          ? "Add to trip"
          : `Add ${names.length} ${names.length === 1 ? "person" : "people"}`}
      </Button>
    </form>
  );
}

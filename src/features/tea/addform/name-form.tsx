"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_NAME_LENGTH } from "../lib/config";
import type { Person, TeaAction } from "../types";

/** First visit on a device: tap your name, or add it. */
export function NameForm({
  people,
  act,
  onDone,
}: {
  people: Person[];
  act: (action: TeaAction) => Promise<string | null>;
  onDone: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return setError("Type your name first.");
    setSaving(true);
    const problem = await act({ type: "join", name: clean });
    setSaving(false);
    if (problem) setError(problem);
    else onDone(clean.toLowerCase());
  }

  return (
    <div>
      {people.length > 0 && (
        <ul className="mb-7 flex flex-wrap gap-2">
          {people.map((p) => (
            <li key={p.id}>
              <Button variant="outline" className="px-5" onClick={() => onDone(p.id)}>
                {p.name}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} noValidate>
        <label htmlFor="name" className="mb-2 block text-lg font-semibold">
          {people.length > 0 ? "Not on the list?" : "Your name"}
        </label>
        <div className="flex gap-2">
          <Input
            id="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="given-name"
            placeholder="First name"
            aria-invalid={error !== null}
            aria-describedby={error ? "name-error" : undefined}
          />
          <Button type="submit" disabled={saving}>
            Add me
          </Button>
        </div>
        {error && (
          <p id="name-error" role="alert" className="mt-2 font-medium text-destructive">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}

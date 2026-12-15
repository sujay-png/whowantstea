"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_NAME_LENGTH } from "../lib/config";
import type { TeaAction } from "../types";

/** Admin only. Stays ready for the next name after each one. */
export function AddPersonForm({ act }: { act: (action: TeaAction) => Promise<string | null> }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) return setError("Type a name first.");
    setSaving(true);
    const problem = await act({ type: "add", name });
    setSaving(false);
    setError(problem);
    if (!problem) setName("");
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <label htmlFor="add-name" className="mb-2 block text-lg font-semibold">
        Add a person
      </label>
      <div className="flex gap-2">
        <Input
          id="add-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          placeholder="Name"
          aria-invalid={error !== null}
          aria-describedby={error ? "add-error" : undefined}
        />
        <Button type="submit" aria-disabled={saving}>
          Add
        </Button>
      </div>
      {error && (
        <p id="add-error" role="alert" className="mt-2 font-medium text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

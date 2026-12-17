"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Change a name, of a person or a trip. */
export function NameForm({
  label,
  name,
  maxLength,
  onSave,
}: {
  label: string;
  name: string;
  maxLength: number;
  onSave: (name: string) => Promise<string | null>;
}) {
  const id = useId();
  const [text, setText] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const problem = await onSave(text);
    setSaving(false);
    setError(problem);
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5">
      <label htmlFor={id} className="mb-2 block text-lg font-semibold">
        {label}
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          maxLength={maxLength}
          autoComplete="off"
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <Button type="submit" aria-disabled={saving}>
          Save
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 font-medium text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

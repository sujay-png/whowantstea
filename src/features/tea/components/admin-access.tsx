"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { TeaAction } from "../types";

export function AdminAccess({
  admin,
  act,
}: {
  admin: boolean;
  act: (action: TeaAction) => Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (admin) {
    return (
      <Button variant="ghost" size="sm" onClick={() => void act({ type: "logout" })}>
        Sign out of admin
      </Button>
    );
  }

  function change(next: boolean) {
    setOpen(next);
    setPassword("");
    setError(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    const problem = await act({ type: "login", password });
    setSaving(false);
    if (problem) setError(problem);
    else change(false);
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => change(true)}>
        Admin
      </Button>
      <Dialog open={open} onOpenChange={change}>
        <DialogContent>
          <DialogTitle>Admin sign in</DialogTitle>
          <DialogDescription>For the person who runs the tea round.</DialogDescription>
          <form onSubmit={submit} className="mt-5">
            <label htmlFor="password" className="mb-2 block text-lg font-semibold">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              aria-invalid={error !== null}
              aria-describedby={error ? "password-error" : undefined}
            />
            {error && (
              <p id="password-error" role="alert" className="mt-2 font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="mt-4 w-full" aria-disabled={saving}>
              Sign in
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

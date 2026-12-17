"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { callApi } from "@/lib/use-live";

/** Resolves to an error message, or null when it worked. */
async function send(method: "POST" | "DELETE", body?: { password: string }) {
  try {
    await callApi("/api/admin", { method, body });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** One sign-in works for every app. */
export function AdminAccess({ admin, onChange }: { admin: boolean; onChange: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (admin) {
    return (
      <Button variant="ghost" size="sm" onClick={() => void send("DELETE").then(onChange)}>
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
    const problem = await send("POST", { password });
    if (!problem) await onChange();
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
          <DialogDescription>For the person who looks after these apps.</DialogDescription>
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

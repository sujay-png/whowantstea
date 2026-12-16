"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Person } from "../types";

/** Admin only: every name with a delete button. The second tap confirms. */
export function RemovePeople({ people, onRemove }: { people: Person[]; onRemove: (person: Person) => void }) {
  const [open, setOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function change(next: boolean) {
    setOpen(next);
    setConfirmingId(null);
  }

  if (people.length === 0 && !open) return null;

  return (
    <>
      <Button variant="destructive" className="mt-3 w-full" onClick={() => change(true)}>
        <Trash2 aria-hidden />
        Delete people
      </Button>
      <Dialog open={open} onOpenChange={change}>
        <DialogContent>
          <DialogTitle>Delete people</DialogTitle>
          <DialogDescription>
            {people.length === 0 ? "Nobody is on the list." : "This also clears their answer for today."}
          </DialogDescription>
          <ul className="mt-4 divide-y divide-primary/15">
            {people.map((p) => (
              <li key={p.id} className="flex min-h-14 items-center justify-between gap-3">
                <span className="min-w-0 text-lg font-medium break-words">{p.name}</span>
                {confirmingId === p.id ? (
                  <span className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setConfirmingId(null)}>
                      Keep
                    </Button>
                    <Button
                      size="sm"
                      autoFocus
                      className="bg-destructive hover:bg-destructive/88"
                      aria-label={`Confirm: delete ${p.name}`}
                      onClick={() => {
                        setConfirmingId(null);
                        onRemove(p);
                      }}
                    >
                      Delete
                    </Button>
                  </span>
                ) : (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="shrink-0"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => setConfirmingId(p.id)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Choice, Person } from "../types";
import { TeaPicker } from "./tea-picker";

function hint(mine: boolean, closed: boolean) {
  if (closed) return "Drinks are being made, so orders are closed.";
  return mine
    ? "You can change it until orders close."
    : "Only choose if this is you. Your name stays on this device.";
}

/** For everyone but the admin: choose a drink for yourself. */
export function MyDrinkDialog({
  person,
  mine,
  closed,
  onClose,
  onChoose,
  onRelease,
}: {
  person: Person | null;
  mine: boolean;
  closed: boolean;
  onClose: () => void;
  onChoose: (person: Person, choice: Choice) => void;
  onRelease: () => void;
}) {
  return (
    <Dialog open={person !== null} onOpenChange={(open) => !open && onClose()}>
      {person && (
        <DialogContent>
          <DialogTitle className="break-words">
            {mine ? `Tea or coffee, ${person.name}?` : `Are you ${person.name}?`}
          </DialogTitle>
          <DialogDescription>{hint(mine, closed)}</DialogDescription>
          <div className="mt-5">
            <TeaPicker
              compact
              value={person.choice}
              disabled={closed}
              onChoose={(c) => onChoose(person, c)}
            />
          </div>
          {mine && (
            <Button variant="ghost" className="mt-2 w-full" onClick={onRelease}>
              I&apos;m not {person.name}
            </Button>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}

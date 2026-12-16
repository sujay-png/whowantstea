"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Choice, Person } from "../types";
import { TeaPicker } from "./tea-picker";

/** Admin only: answer for someone, free up their name, or remove them. */
export function PersonDialog({
  person,
  closed,
  onClose,
  onChoose,
  onUnlink,
  onRemove,
}: {
  person: Person | null;
  closed: boolean;
  onClose: () => void;
  onChoose: (person: Person, choice: Choice) => void;
  onUnlink: (person: Person) => void;
  onRemove: (person: Person) => void;
}) {
  return (
    <Dialog open={person !== null} onOpenChange={(open) => !open && onClose()}>
      {person && (
        <DialogContent>
          <DialogTitle className="break-words">A drink for {person.name}</DialogTitle>
          <DialogDescription>
            {closed ? "Drinks are being made. Reopen orders to change this." : "You can answer for them."}
          </DialogDescription>
          <div className="mt-5">
            <TeaPicker compact value={person.choice} disabled={closed} onChoose={(c) => onChoose(person, c)} />
          </div>
          {person.linked && (
            <Button variant="ghost" className="mt-3 w-full" onClick={() => onUnlink(person)}>
              Let {person.name} use a new device
            </Button>
          )}
          <Button variant="destructive" className="mt-1 w-full" onClick={() => onRemove(person)}>
            Remove {person.name} from the list
          </Button>
        </DialogContent>
      )}
    </Dialog>
  );
}

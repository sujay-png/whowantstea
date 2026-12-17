"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { NameForm } from "../addform/name-form";
import type { Trip, TripAction } from "../types";

/** The pencil beside the trip's name: rename it, or delete it. */
export function TripSettings({
  trip,
  act,
  onDelete,
}: {
  trip: Trip;
  act: (action: TripAction) => Promise<string | null>;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Change this trip" onClick={() => setOpen(true)}>
        <Pencil aria-hidden />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Change this trip</DialogTitle>
          <DialogDescription>Fix the name, or delete the trip.</DialogDescription>
          <NameForm
            label="Trip name"
            name={trip.name}
            maxLength={40}
            onSave={async (name) => {
              const problem = await act({ type: "renameTrip", name });
              if (!problem) setOpen(false);
              return problem;
            }}
          />
          <Button
            variant="destructive"
            className="mt-5 w-full"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            Delete this trip
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

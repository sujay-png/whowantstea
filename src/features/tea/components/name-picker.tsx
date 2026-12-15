"use client";

import { Button } from "@/components/ui/button";
import type { Person } from "../types";

/** First visit on a device: tap your name. Names already in use aren't offered. */
export function NamePicker({ people, onPick }: { people: Person[]; onPick: (id: string) => void }) {
  const free = people.filter((p) => !p.linked);
  return (
    <div>
      {free.length > 0 && (
        <ul className="mb-5 flex flex-wrap gap-2">
          {free.map((p) => (
            <li key={p.id}>
              <Button variant="outline" className="px-5" onClick={() => onPick(p.id)}>
                {p.name}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="max-w-[38ch] text-lg">
        {free.length > 0 ? "Don't see your name? Ask the admin to add you." : "Ask the admin to add your name."}
      </p>
    </div>
  );
}

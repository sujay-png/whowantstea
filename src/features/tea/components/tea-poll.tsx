"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NameForm } from "../addform/name-form";
import { setMyId, useMyId } from "../hooks/use-my-id";
import { useTea } from "../hooks/use-tea";
import { longDate } from "../lib/format";
import type { Choice } from "../types";
import { PersonDialog } from "./person-dialog";
import { RoundActions } from "./round-actions";
import { TeaGlass } from "./tea-glass";
import { TeaPicker } from "./tea-picker";
import { TeaTray } from "./tea-tray";

function headline(name: string, choice: Choice | null, closed: boolean) {
  if (closed) {
    if (choice === "milk") return `Your milk tea is on its way, ${name}`;
    if (choice === "lime") return `Your lime tea is on its way, ${name}`;
    return "Tea is being made";
  }
  if (choice === "milk") return `Milk tea for ${name}`;
  if (choice === "lime") return `Lime tea for ${name}`;
  if (choice === "none") return `No tea for ${name} today`;
  return `Tea, ${name}?`;
}

export function TeaPoll() {
  const { state, error, act } = useTea();
  const myId = useMyId();
  const [pickedId, setPickedId] = useState<string | null>(null);

  if (!state) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
        <TeaGlass tea="milk" steam className="h-36" />
        <p role="status" className="max-w-[34ch] text-xl font-semibold">
          {error ?? "Getting today's tray"}
        </p>
      </main>
    );
  }

  const me = state.people.find((p) => p.id === myId) ?? null;
  const picked = state.people.find((p) => p.id === pickedId) ?? null;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-10 sm:px-8 sm:pt-8 lg:pb-16">
      <header className="flex min-h-11 items-center justify-between gap-4 text-lg font-semibold">
        <p>{longDate(state.date)}</p>
        {me && (
          <Button variant="ghost" size="sm" className="-mr-4" onClick={() => setMyId(null)}>
            Not {me.name}?
          </Button>
        )}
      </header>

      <div className="mt-5 grid gap-8 lg:mt-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h1 className="display mb-5 text-[2.75rem] break-words sm:mb-7 sm:text-6xl">
            {me ? headline(me.name, me.choice, state.closed) : "Who's having tea?"}
          </h1>
          {me ? (
            <TeaPicker
              value={me.choice}
              disabled={state.closed}
              onChoose={(choice) => void act({ type: "choose", id: me.id, choice })}
            />
          ) : (
            <NameForm people={state.people} act={act} onDone={setMyId} />
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-card px-5 py-3 font-medium text-destructive">
              {error}
            </p>
          )}
        </div>

        <div>
          <TeaTray state={state} onPick={(p) => setPickedId(p.id)} />
          <RoundActions state={state} act={(action) => void act(action)} />
        </div>
      </div>

      <PersonDialog
        person={picked}
        closed={state.closed}
        onClose={() => setPickedId(null)}
        onChoose={(person, choice) => {
          void act({ type: "choose", id: person.id, choice });
          setPickedId(null);
        }}
        onRemove={(person) => {
          void act({ type: "remove", id: person.id });
          setPickedId(null);
        }}
      />
    </main>
  );
}

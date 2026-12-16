"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AddPersonForm } from "../addform/add-person-form";
import { useTea } from "../hooks/use-tea";
import { CHOICE_LABEL, longDate } from "../lib/format";
import type { Choice } from "../types";
import { AdminAccess } from "./admin-access";
import { NamePicker } from "./name-picker";
import { MyDrinkDialog } from "./my-drink-dialog";
import { PersonDialog } from "./person-dialog";
import { RemovePeople } from "./remove-people";
import { RoundActions } from "./round-actions";
import { TeaGlass } from "./tea-glass";
import { TeaPicker } from "./tea-picker";
import { TeaTray } from "./tea-tray";

function headline(name: string, choice: Choice | null, closed: boolean) {
  if (closed) {
    if (choice === null || choice === "none") return "Drinks are being made";
    return `Your ${CHOICE_LABEL[choice].toLowerCase()} is on its way, ${name}`;
  }
  if (choice === null) return `Tea or coffee, ${name}?`;
  if (choice === "none") return `Nothing for ${name} today`;
  return `${CHOICE_LABEL[choice]} for ${name}`;
}

export function TeaPoll() {
  const { state, error, act } = useTea();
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

  const me = state.people.find((p) => p.id === state.me) ?? null;
  const picked = state.people.find((p) => p.id === pickedId) ?? null;

  if (!state.admin) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pt-6 pb-6 sm:px-8 sm:pt-10">
        <h1 className="mb-4 text-center text-lg font-semibold">{longDate(state.date)}</h1>
        {error && (
          <p role="alert" className="mb-4 rounded-2xl bg-card px-5 py-3 font-medium text-destructive">
            {error}
          </p>
        )}
        <TeaTray state={state} onPick={(p) => setPickedId(p.id)} />
        <footer className="mt-auto flex justify-center pt-8">
          <AdminAccess admin={false} act={act} />
        </footer>
        <MyDrinkDialog
          person={picked}
          mine={me !== null}
          closed={state.closed}
          onClose={() => setPickedId(null)}
          onChoose={async (person, choice) => {
            setPickedId(null);
            // The first choice also ties this name to this device.
            const problem = me ? null : await act({ type: "claim", id: person.id });
            if (!problem) await act({ type: "choose", id: person.id, choice });
          }}
          onRelease={() => {
            setPickedId(null);
            void act({ type: "release" });
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-10 sm:px-8 sm:pt-8 lg:pb-16">
      <header className="flex min-h-11 items-center justify-between gap-4 text-lg font-semibold">
        <p>{longDate(state.date)}</p>
        {me && (
          <Button variant="ghost" size="sm" className="-mr-4" onClick={() => void act({ type: "release" })}>
            Not {me.name}?
          </Button>
        )}
      </header>

      <div className="mt-5 grid gap-8 lg:mt-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h1 className="display mb-5 text-[2.75rem] break-words sm:mb-7 sm:text-6xl">
            {me ? headline(me.name, me.choice, state.closed) : "Tap your name"}
          </h1>
          {me ? (
            <TeaPicker
              value={me.choice}
              disabled={state.closed}
              onChoose={(choice) => void act({ type: "choose", id: me.id, choice })}
            />
          ) : (
            <NamePicker people={state.people} onPick={(id) => void act({ type: "claim", id })} />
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
          <AddPersonForm act={act} />
          <RemovePeople
            people={state.people}
            onRemove={(person) => void act({ type: "remove", id: person.id })}
          />
        </div>
      </div>

      <footer className="mt-10 flex justify-center">
        <AdminAccess admin act={act} />
      </footer>

      <PersonDialog
        person={picked}
        closed={state.closed}
        onClose={() => setPickedId(null)}
        onChoose={(person, choice) => {
          void act({ type: "choose", id: person.id, choice });
          setPickedId(null);
        }}
        onUnlink={(person) => {
          void act({ type: "unlink", id: person.id });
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

"use client";

import { CHOICE_LABEL, countTeas } from "../lib/format";
import type { Person, TeaState } from "../types";
import { TeaGlass } from "./tea-glass";

const ORDER = { milk: 0, lime: 1, none: 3 } as const;
const rank = (p: Person) => (p.choice ? ORDER[p.choice] : 2);

function Count({ value, label }: { value: number; label: string }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="display text-7xl tabular-nums sm:text-8xl">{value}</span>
      <span className="text-xl font-semibold">{label}</span>
    </p>
  );
}

export function TeaTray({ state, onPick }: { state: TeaState; onPick: (person: Person) => void }) {
  const { milk, lime, waiting } = countTeas(state.people);
  const onTray = state.people.filter((p) => p.choice !== "none").sort((a, b) => rank(a) - rank(b));
  const skipping = state.people.filter((p) => p.choice === "none");

  return (
    <section aria-label="Today's order" className="tray px-6 pt-7 pb-7 sm:px-8 sm:pt-8 sm:pb-9">
      <div className="flex items-baseline gap-8" aria-live="polite">
        <Count value={milk} label="milk" />
        <Count value={lime} label="lime" />
      </div>

      {state.people.length === 0 ? (
        <p className="mt-5 max-w-[34ch] text-lg">
          The tray is empty. Add your name, then share the link so everyone else can add theirs.
        </p>
      ) : (
        <>
          <p className="mt-1 text-lg">
            {waiting === 0
              ? "Everyone has answered."
              : state.closed
                ? `${waiting} didn't answer.`
                : `${waiting} still to answer. Tap an empty glass to fill it for them.`}
          </p>
          <ul className="mt-6 grid grid-cols-4 gap-x-1 gap-y-5 sm:grid-cols-5 xl:grid-cols-6">
            {onTray.map((p) => (
              <li key={p.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onPick(p)}
                  aria-label={`${p.name}: ${p.choice ? CHOICE_LABEL[p.choice] : "not answered"}. Change`}
                  className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-2xl pb-1 outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <TeaGlass tea={p.choice} className="-mt-3 h-[5.5rem]" />
                  <span className="line-clamp-2 w-full px-0.5 text-center text-[0.95rem] leading-tight font-medium break-words">
                    {p.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {skipping.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-1 gap-y-0">
              <span className="mr-1">No tea for</span>
              {skipping.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPick(p)}
                  className="h-11 cursor-pointer rounded-full px-2 font-semibold underline decoration-primary/35 decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

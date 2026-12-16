"use client";

import { CHOICE_LABEL, countChoice, DRINKS, SHORT_LABEL } from "../lib/format";
import { cn } from "@/lib/utils";
import type { Person, TeaState } from "../types";
import { TeaGlass } from "./tea-glass";

/** Drinks in menu order, then people still to answer. */
const rank = ({ choice }: Person) =>
  choice === null || choice === "none" ? DRINKS.length : DRINKS.indexOf(choice);

function Count({ value, label }: { value: number; label: string }) {
  return (
    <p className="flex flex-col">
      <span className="display text-6xl tabular-nums sm:text-8xl">{value}</span>
      <span className="text-lg leading-tight font-semibold">{label}</span>
    </p>
  );
}

function Glass({ person, mine }: { person: Person; mine: boolean }) {
  return (
    <>
      <TeaGlass tea={person.choice} className="-mt-3 h-[5.5rem]" />
      <span
        className={cn(
          "-mx-1.5 line-clamp-2 max-w-[calc(100%+0.75rem)] rounded-full px-1.5 text-center text-sm leading-tight font-medium break-words sm:text-[0.95rem]",
          mine && "bg-primary py-0.5 text-primary-foreground",
        )}
      >
        {person.name}
      </span>
    </>
  );
}

/** The admin can tap any glass. Others can tap their own, or a free one until they have one. */
function canPick(state: TeaState, person: Person) {
  if (state.admin) return true;
  return state.me ? person.id === state.me : !person.linked;
}

function message(state: TeaState) {
  const waiting = countChoice(state.people, null);
  const count =
    waiting === 0
      ? "Everyone has answered."
      : `${waiting} ${state.closed ? "didn't answer" : "still to answer"}.`;
  if (state.admin) return state.closed || waiting === 0 ? count : `${count} Tap a glass to answer for them.`;

  const me = state.people.find((p) => p.id === state.me);
  if (state.closed) {
    return me?.choice && me.choice !== "none"
      ? `Your ${CHOICE_LABEL[me.choice].toLowerCase()} is on its way, ${me.name}.`
      : "Drinks are being made.";
  }
  if (!me) return `${count} Tap the glass with your name.`;
  if (me.choice === null) return `${count} Tap your glass to choose, ${me.name}.`;
  return `${CHOICE_LABEL[me.choice]} for you, ${me.name}. Tap your ${me.choice === "none" ? "name" : "glass"} to change it.`;
}

/** The whole app for everyone but the admin. */
export function TeaTray({ state, onPick }: { state: TeaState; onPick: (person: Person) => void }) {
  const onTray = state.people
    .filter((p) => p.choice !== "none")
    .sort((a, b) => {
      const mine = state.admin ? 0 : Number(b.id === state.me) - Number(a.id === state.me);
      return mine || rank(a) - rank(b);
    });
  const skipping = state.people.filter((p) => p.choice === "none");

  return (
    <section aria-label="Today's order" className="tray px-6 pt-7 pb-7 sm:px-8 sm:pt-8 sm:pb-9">
      <div className="grid grid-cols-4 gap-2" aria-live="polite">
        {DRINKS.map((drink) => (
          <Count key={drink} value={countChoice(state.people, drink)} label={SHORT_LABEL[drink]} />
        ))}
      </div>

      {state.people.length === 0 ? (
        <p className="mt-5 max-w-[34ch] text-lg">
          {state.admin
            ? "The tray is empty. Add everyone's names, then share the link."
            : "The tray is empty. The admin hasn't added anyone yet."}
        </p>
      ) : (
        <>
          <p className="mt-4 text-lg">{message(state)}</p>
          <ul className="mt-6 grid grid-cols-3 gap-x-1 gap-y-5 min-[350px]:grid-cols-4 sm:grid-cols-5">
            {onTray.map((p) => (
              <li key={p.id} className="min-w-0">
                {canPick(state, p) ? (
                  <button
                    type="button"
                    onClick={() => onPick(p)}
                    aria-label={`${p.name}: ${p.choice ? CHOICE_LABEL[p.choice] : "not answered"}. Change`}
                    className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-2xl pb-1 outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <Glass person={p} mine={p.id === state.me} />
                  </button>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 pb-1">
                    <Glass person={p} mine={false} />
                    <span className="sr-only">{p.choice ? CHOICE_LABEL[p.choice] : "Not answered"}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {skipping.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-1 gap-y-0">
              <span className="mr-1">Nothing for</span>
              {skipping.map((p) =>
                canPick(state, p) ? (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onPick(p)}
                    className="h-11 cursor-pointer rounded-full px-2 font-semibold underline decoration-primary/35 decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {p.name}
                  </button>
                ) : (
                  <span key={p.id} className="px-2 font-semibold">
                    {p.name}
                  </span>
                ),
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

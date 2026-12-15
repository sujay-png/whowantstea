import "server-only";
import { MAX_NAME_LENGTH, MAX_PEOPLE, OFFICE_TIME_ZONE } from "../lib/config";
import { run, toMap } from "../repository/store";
import type { Choice, TeaAction, TeaState } from "../types";

/** A problem the person can fix; its message is shown as is. */
export class TeaError extends Error {}

const PEOPLE = "tea:people"; // id -> name, kept forever
const CLOSED = "closed";
const vote = (id: string) => `vote:${id}`;
const CHOICES: Choice[] = ["milk", "lime", "none"];
const WEEK = 7 * 24 * 60 * 60;

function today() {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: OFFICE_TIME_ZONE }).format(new Date());
}
const dayKey = () => `tea:day:${today()}`;

export async function getTea(): Promise<TeaState> {
  const date = today();
  const [rawPeople, rawDay] = await run([
    ["HGETALL", PEOPLE],
    ["HGETALL", `tea:day:${date}`],
  ]);
  const day = toMap(rawDay);
  return {
    date,
    closed: day.has(CLOSED),
    people: [...toMap(rawPeople)]
      .map(([id, name]) => ({ id, name, choice: (day.get(vote(id)) as Choice | undefined) ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function applyAction(action: TeaAction): Promise<TeaState> {
  const state = await getTea();
  const day = dayKey();

  switch (action.type) {
    case "join": {
      const name = String(action.name ?? "").trim().replace(/\s+/g, " ");
      if (!name) throw new TeaError("Type your name first.");
      if (name.length > MAX_NAME_LENGTH) throw new TeaError(`Keep it under ${MAX_NAME_LENGTH} letters.`);
      const id = name.toLowerCase();
      const existing = state.people.find((p) => p.id === id);
      if (existing) {
        throw new TeaError(
          `${existing.name} is already on the list. If that's you, tap the name. If not, add your initial.`,
        );
      }
      if (state.people.length >= MAX_PEOPLE) throw new TeaError("The list is full. Remove someone first.");
      await run([["HSET", PEOPLE, id, name]]);
      break;
    }
    case "choose": {
      if (!CHOICES.includes(action.choice)) throw new TeaError("Pick milk tea, lime tea or no tea.");
      if (!state.people.some((p) => p.id === action.id)) {
        throw new TeaError("That name is no longer on the list. Add it again.");
      }
      if (state.closed) throw new TeaError("Tea is already being made. Reopen orders to change this.");
      await run([
        ["HSET", day, vote(action.id), action.choice],
        ["EXPIRE", day, WEEK],
      ]);
      break;
    }
    case "remove":
      await run([
        ["HDEL", PEOPLE, String(action.id)],
        ["HDEL", day, vote(String(action.id))],
      ]);
      break;
    case "close":
      await run([
        ["HSET", day, CLOSED, "1"],
        ["EXPIRE", day, WEEK],
      ]);
      break;
    case "reopen":
      await run([["HDEL", day, CLOSED]]);
      break;
    case "reset":
      await run([["DEL", day]]);
      break;
    default:
      throw new TeaError("Unknown action.");
  }
  return getTea();
}

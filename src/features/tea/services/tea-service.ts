import "server-only";
import { readAdmin } from "@/lib/admin-session";
import { NotAllowedError, UserError } from "@/lib/errors";
import { run, toMap } from "@/lib/redis";
import { DRINKS } from "../lib/format";
import { MAX_NAME_LENGTH, MAX_PEOPLE, OFFICE_TIME_ZONE } from "../lib/config";
import type { Choice, TeaAction, TeaState } from "../types";
import { readDevice, writeDevice } from "./session";

const PEOPLE = "tea:people"; // id -> name, kept forever
const DEVICES = "tea:devices"; // id -> secret held by the one device using that name
const CLOSED = "closed";
const vote = (id: string) => `vote:${id}`;
const CHOICES: Choice[] = [...DRINKS, "none"];
const WEEK = 7 * 24 * 60 * 60;

function today() {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: OFFICE_TIME_ZONE }).format(new Date());
}
/** "navaneeth" -> "Navaneeth", however the admin typed it. */
const tidyName = (name: string) => name.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
const dayKey = () => `tea:day:${today()}`;

export async function getTea(): Promise<TeaState> {
  const date = today();
  const [device, admin] = await Promise.all([readDevice(), readAdmin()]);
  const [rawPeople, rawDevices, rawDay] = await run([
    ["HGETALL", PEOPLE],
    ["HGETALL", DEVICES],
    ["HGETALL", `tea:day:${date}`],
  ]);
  const day = toMap(rawDay);
  const people = toMap(rawPeople);
  const devices = toMap(rawDevices);
  const isMine = device !== null && people.has(device.id) && devices.get(device.id) === device.secret;
  return {
    date,
    me: isMine ? device.id : null,
    admin,
    closed: day.has(CLOSED),
    people: [...people]
      .map(([id, name]) => ({
        id,
        name: tidyName(name),
        choice: (day.get(vote(id)) as Choice | undefined) ?? null,
        linked: devices.has(id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

const ADMIN_ONLY: TeaAction["type"][] = ["add", "remove", "unlink", "close", "reopen", "reset"];

export async function applyAction(action: TeaAction): Promise<TeaState> {
  const state = await getTea();
  const day = dayKey();
  if (ADMIN_ONLY.includes(action.type) && !state.admin)
    throw new NotAllowedError("Only the admin can do that.");

  switch (action.type) {
    case "claim": {
      const id = String(action.id);
      if (!state.people.some((p) => p.id === id)) throw new UserError("That name is no longer on the list.");
      const secret = crypto.randomUUID();
      // Set only if nobody holds it, so two people can't take the same name.
      const [claimed] = await run([["HSETNX", DEVICES, id, secret]]);
      if (!claimed)
        throw new UserError("That name is already in use on another device. Ask the admin to free it.");
      if (state.me) await run([["HDEL", DEVICES, state.me]]);
      await writeDevice({ id, secret });
      break;
    }
    case "release":
      if (state.me) await run([["HDEL", DEVICES, state.me]]);
      await writeDevice(null);
      break;
    case "unlink":
      await run([["HDEL", DEVICES, String(action.id)]]);
      break;
    case "add": {
      const name = String(action.name ?? "")
        .trim()
        .replace(/\s+/g, " ");
      if (!name) throw new UserError("Type a name first.");
      if (name.length > MAX_NAME_LENGTH) throw new UserError(`Keep it under ${MAX_NAME_LENGTH} letters.`);
      const id = name.toLowerCase();
      const existing = state.people.find((p) => p.id === id);
      if (existing) {
        throw new UserError(
          `${existing.name} is already on the list. If this is someone else, add their initial.`,
        );
      }
      if (state.people.length >= MAX_PEOPLE) throw new UserError("The list is full. Remove someone first.");
      await run([["HSET", PEOPLE, id, name]]);
      break;
    }
    case "choose": {
      if (!state.admin && action.id !== state.me)
        throw new NotAllowedError("You can only choose your own drink.");
      if (!CHOICES.includes(action.choice)) throw new UserError("Pick a drink from the list.");
      if (!state.people.some((p) => p.id === action.id)) {
        throw new UserError("That name is no longer on the list.");
      }
      if (state.closed) throw new UserError("Drinks are already being made, so orders are closed.");
      await run([
        ["HSET", day, vote(action.id), action.choice],
        ["EXPIRE", day, WEEK],
      ]);
      break;
    }
    case "remove":
      await run([
        ["HDEL", PEOPLE, String(action.id)],
        ["HDEL", DEVICES, String(action.id)],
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
      throw new UserError("Unknown action.");
  }
  return getTea();
}

/** Just the names, so other apps can offer them. */
export async function getOfficeNames(): Promise<string[]> {
  const [people] = await run([["HGETALL", PEOPLE]]);
  return [...toMap(people).values()].map(tidyName).sort((a, b) => a.localeCompare(b));
}

/** The name this device picked in Chai time, so other apps can say "you". */
export async function getMyName(): Promise<string | null> {
  const { me, people } = await getTea();
  return people.find((p) => p.id === me)?.name ?? null;
}

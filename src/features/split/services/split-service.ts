import "server-only";
import { getMyName, getOfficeNames } from "@/features/tea/services/tea-service";
import { readAdmin, requireAdmin } from "@/lib/admin-session";
import { UserError } from "@/lib/errors";
import { run, toMap } from "@/lib/redis";
import { guessCategory, isCategory } from "../lib/categories";
import { dayFromTime, isDay } from "../lib/format";
import { splitProblem, totalSpent, transfersOf } from "../lib/money";
import type { Expense, Payment, Trip, TripAction, TripsState, TripState } from "../types";

const TRIPS = "split:trips"; // trip id -> name
// One hash per trip. Each person, expense and payment has its own field, so two edits never clash.
const tripKey = (id: string) => `split:trip:${id}`;
const MEMBER = "member:";
const EXPENSE = "expense:";
const PAYMENT = "payment:";

const MAX_AMOUNT = 1_00_00_000_00; // one crore rupees, in paise
const MAX_PEOPLE = 100;

const newId = () => crypto.randomUUID().replaceAll("-", "").slice(0, 12);

function checkAmount(amount: unknown) {
  if (!Number.isInteger(amount) || (amount as number) <= 0) throw new UserError("Type the amount first.");
  if ((amount as number) > MAX_AMOUNT) throw new UserError("That amount is too big.");
}

function cleanText(value: unknown, what: string, max: number) {
  const text = String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
  if (!text) throw new UserError(`Type ${what} first.`);
  if (text.length > max) throw new UserError(`Keep ${what} under ${max} letters.`);
  return text;
}

/** Expenses saved by the first version have no category, day or exact amounts. */
type StoredExpense = Omit<Expense, "fixed" | "category" | "day"> &
  Partial<Pick<Expense, "fixed" | "category" | "day">>;

function toTrip(id: string, name: string, raw: unknown): Trip {
  const fields = [...toMap(raw)];
  const all = <T>(prefix: string) =>
    fields
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => ({ ...JSON.parse(value), id: key.slice(prefix.length) }) as T);
  return {
    id,
    name,
    members: all<Trip["members"][number]>(MEMBER).sort((a, b) => a.name.localeCompare(b.name)),
    expenses: all<StoredExpense>(EXPENSE)
      .map((e) => ({
        ...e,
        fixed: e.fixed ?? {},
        category: e.category ?? guessCategory(e.title),
        day: e.day ?? dayFromTime(e.createdAt),
      }))
      .sort((a, b) => b.day.localeCompare(a.day) || b.createdAt - a.createdAt || (a.id < b.id ? -1 : 1)),
    payments: all<Payment>(PAYMENT).sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1)),
  };
}

export async function getTrips(): Promise<TripsState> {
  const [names] = await run([["HGETALL", TRIPS]]);
  const entries = [...toMap(names)];
  const hashes = entries.length ? await run(entries.map(([id]) => ["HGETALL", tripKey(id)])) : [];
  return {
    admin: await readAdmin(),
    trips: entries.map(([id, name], i) => {
      const trip = toTrip(id, name, hashes[i]);
      return {
        id,
        name,
        people: trip.members.length,
        total: totalSpent(trip),
      };
    }),
  };
}

export async function createTrip(rawName: unknown): Promise<{ id: string }> {
  await requireAdmin();
  const name = cleanText(rawName, "a trip name", 40);
  const id = newId();
  await run([["HSET", TRIPS, id, name]]);
  return { id };
}

async function loadTrip(id: string): Promise<Trip> {
  const [names, raw] = await run([
    ["HGETALL", TRIPS],
    ["HGETALL", tripKey(id)],
  ]);
  const name = toMap(names).get(id);
  if (!name) throw new UserError("This trip doesn't exist any more.");
  return toTrip(id, name, raw);
}

export async function getTrip(id: string): Promise<TripState> {
  const [trip, admin, myName] = await Promise.all([loadTrip(id), readAdmin(), getMyName()]);
  const me = myName && trip.members.find((m) => m.name.toLowerCase() === myName.toLowerCase());
  return { admin, trip, me: me ? me.id : null, officeNames: admin ? await getOfficeNames() : [] };
}

export async function changeTrip(id: string, action: TripAction): Promise<TripState | { deleted: true }> {
  await requireAdmin();
  const trip = await loadTrip(id);
  const key = tripKey(id);
  const isMember = (memberId: unknown) => trip.members.some((m) => m.id === memberId);

  switch (action.type) {
    case "addPeople": {
      const taken = new Set(trip.members.map((m) => m.name.toLowerCase()));
      const names = (Array.isArray(action.names) ? action.names : [])
        .filter((name) => String(name).trim())
        .map((name) => cleanText(name, "each name", 20))
        .filter((name) => !taken.has(name.toLowerCase()) && taken.add(name.toLowerCase()));
      if (!names.length) throw new UserError("Everyone you typed is already on the trip.");
      if (trip.members.length + names.length > MAX_PEOPLE)
        throw new UserError(`A trip can have ${MAX_PEOPLE} people.`);
      await run(names.map((name) => ["HSET", key, MEMBER + newId(), JSON.stringify({ name })]));
      break;
    }
    case "removePerson": {
      const inExpenses = trip.expenses.filter(
        (e) => e.paidBy === action.id || e.sharedBy.includes(action.id),
      ).length;
      const inPayments = trip.payments.some((p) => p.from === action.id || p.to === action.id);
      if (inExpenses) {
        throw new UserError(
          `They are part of ${inExpenses} ${inExpenses === 1 ? "expense" : "expenses"}. Take them out of those first.`,
        );
      }
      if (inPayments) throw new UserError("They are part of a payment. Undo it first.");
      await run([["HDEL", key, MEMBER + String(action.id)]]);
      break;
    }
    case "renamePerson": {
      const name = cleanText(action.name, "a name", 20);
      if (!isMember(action.id)) throw new UserError("They are no longer on the trip.");
      if (trip.members.some((m) => m.id !== action.id && m.name.toLowerCase() === name.toLowerCase())) {
        throw new UserError(`${name} is already on the trip.`);
      }
      await run([["HSET", key, MEMBER + action.id, JSON.stringify({ name })]]);
      break;
    }
    case "renameTrip":
      await run([["HSET", TRIPS, id, cleanText(action.name, "a trip name", 40)]]);
      break;
    case "saveExpense": {
      const title = cleanText(action.title, "what it was for", 40);
      const { amount, paidBy, day } = action;
      checkAmount(amount);
      if (!isMember(paidBy)) throw new UserError("Choose who paid.");
      if (!isDay(day)) throw new UserError("Choose the day.");
      const category = isCategory(action.category) ? action.category : guessCategory(title);
      const chosen = new Set(Array.isArray(action.sharedBy) ? action.sharedBy : []);
      const sharedBy = trip.members.map((m) => m.id).filter((memberId) => chosen.has(memberId));
      const fixed: Expense["fixed"] = {};
      for (const memberId of sharedBy) {
        const exact = action.fixed?.[memberId];
        if (exact === undefined) continue;
        checkAmount(exact);
        fixed[memberId] = exact;
      }
      const problem = splitProblem({ amount, sharedBy, fixed });
      if (problem) throw new UserError(problem);
      const existing = action.id ? trip.expenses.find((e) => e.id === action.id) : undefined;
      if (action.id && !existing) throw new UserError("This expense was deleted.");
      const createdAt = existing?.createdAt ?? Date.now();
      const expense = { title, amount, paidBy, sharedBy, fixed, category, day, createdAt };
      await run([["HSET", key, EXPENSE + (existing?.id ?? newId()), JSON.stringify(expense)]]);
      break;
    }
    case "addMoney": {
      const { to, amount } = action;
      checkAmount(amount);
      if (amount % 100) throw new UserError("Use whole rupees, like 2000.");
      if (!isMember(to)) throw new UserError("Choose who got the money.");
      const from = [...new Set(Array.isArray(action.from) ? action.from : [])].filter(
        (p) => isMember(p) && p !== to,
      );
      if (!from.length) throw new UserError("Tap who gave the money.");
      const createdAt = Date.now();
      await run(
        from.map((p) => ["HSET", key, PAYMENT + newId(), JSON.stringify({ from: p, to, amount, createdAt })]),
      );
      break;
    }
    case "deleteExpense":
      await run([["HDEL", key, EXPENSE + String(action.id)]]);
      break;
    case "markPaid": {
      // Only a payment that is still due, so a double tap can't count twice.
      const due = transfersOf(trip).some(
        (t) => t.from === action.from && t.to === action.to && t.amount === action.amount,
      );
      if (!due) throw new UserError("This has changed. Check the list again.");
      const { from, to, amount } = action;
      await run([
        ["HSET", key, PAYMENT + newId(), JSON.stringify({ from, to, amount, createdAt: Date.now() })],
      ]);
      break;
    }
    case "undoPaid":
      await run([["HDEL", key, PAYMENT + String(action.id)]]);
      break;
    case "deleteTrip":
      await run([
        ["HDEL", TRIPS, id],
        ["DEL", key],
      ]);
      return { deleted: true };
    default:
      throw new UserError("Unknown action.");
  }
  return getTrip(id);
}

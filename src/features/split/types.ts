import type { Category } from "./lib/categories";

export type Member = { id: string; name: string };

export type Expense = {
  id: string;
  title: string;
  /** Money is always whole paise, so nothing is lost to rounding. */
  amount: number;
  paidBy: string;
  /** Who shares the cost: in equal parts, except for anyone in `fixed`. */
  sharedBy: string[];
  /** People who pay an exact amount. Everyone else shares what is left. */
  fixed: Record<string, number>;
  category: Category;
  /** The day it was spent, YYYY-MM-DD. */
  day: string;
  createdAt: number;
};

/** Money one person has handed to another: an advance, or settling up. */
export type Payment = { id: string; from: string; to: string; amount: number; createdAt: number };

export type Transfer = { from: string; to: string; amount: number };

export type Trip = {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[]; // newest first
  payments: Payment[];
};

export type TripState = {
  admin: boolean;
  trip: Trip;
  /** Which member is looking, when their Chai time name is on the trip. */
  me: string | null;
  /** Names from Chai time, offered when adding people. Only sent to the admin. */
  officeNames: string[];
};

export type TripsState = {
  admin: boolean;
  trips: { id: string; name: string; people: number; total: number }[];
};

export type TripsAction = { name: string };

export type TripAction =
  | { type: "addPeople"; names: string[] }
  | { type: "removePerson"; id: string }
  | { type: "renamePerson"; id: string; name: string }
  | ({ type: "saveExpense"; id?: string } & Omit<Expense, "id" | "createdAt">)
  | { type: "deleteExpense"; id: string }
  | { type: "markPaid"; from: string; to: string; amount: number }
  | { type: "addMoney"; from: string[]; to: string; amount: number }
  | { type: "undoPaid"; id: string }
  | { type: "renameTrip"; name: string }
  | { type: "deleteTrip" };

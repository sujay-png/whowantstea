export type Drink = "milk" | "lime" | "black" | "coffee";
export type Choice = Drink | "none";

export type Person = {
  id: string;
  name: string;
  /** null means they haven't answered yet today. */
  choice: Choice | null;
  /** True once someone has picked this name on their phone or laptop. */
  linked: boolean;
};

export type TeaState = {
  /** Office-local date, YYYY-MM-DD. A new date is a fresh poll. */
  date: string;
  /** True once someone has started making the drinks. */
  closed: boolean;
  people: Person[];
  /** Who is asking: their own id, and whether they are the admin. */
  me: string | null;
  admin: boolean;
};

export type TeaAction =
  // Everyone
  | { type: "claim"; id: string }
  | { type: "release" }
  | { type: "choose"; id: string; choice: Choice } // own id only, unless admin
  | { type: "login"; password: string }
  // Admin only
  | { type: "logout" }
  | { type: "add"; name: string }
  | { type: "remove"; id: string }
  | { type: "unlink"; id: string }
  | { type: "close" }
  | { type: "reopen" }
  | { type: "reset" };

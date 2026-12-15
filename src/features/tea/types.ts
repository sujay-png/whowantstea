export type Choice = "milk" | "lime" | "none";

export type Person = {
  id: string;
  name: string;
  /** null means they haven't answered yet today. */
  choice: Choice | null;
};

export type TeaState = {
  /** Office-local date, YYYY-MM-DD. A new date is a fresh poll. */
  date: string;
  /** True once someone has started making the tea. */
  closed: boolean;
  people: Person[];
};

export type TeaAction =
  | { type: "join"; name: string }
  | { type: "choose"; id: string; choice: Choice }
  | { type: "remove"; id: string }
  | { type: "close" }
  | { type: "reopen" }
  | { type: "reset" };

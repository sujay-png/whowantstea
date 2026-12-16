import type { Choice, Drink, Person } from "../types";

/** Every drink on offer, in the order they appear. */
export const DRINKS: Drink[] = ["milk", "lime", "black", "coffee"];

export const CHOICE_LABEL: Record<Choice, string> = {
  milk: "Milk tea",
  lime: "Lime tea",
  black: "Black tea",
  coffee: "Coffee",
  none: "Nothing",
};

/** For tight spaces, where a glass or the other drinks give the context. */
export const SHORT_LABEL: Record<Drink, string> = {
  milk: "Milk",
  lime: "Lime",
  black: "Black",
  coffee: "Coffee",
};

export function countChoice(people: Person[], choice: Choice | null) {
  return people.filter((p) => p.choice === choice).length;
}

/** "5 milk tea, 3 black tea, 2 coffee", leaving out whichever is zero. */
export function orderSummary(people: Person[]) {
  return DRINKS.map((drink) => [countChoice(people, drink), CHOICE_LABEL[drink].toLowerCase()] as const)
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${count} ${label}`)
    .join(", ");
}

export function longDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function whatsappLink(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

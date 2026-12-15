import type { Choice, Person } from "../types";

export const CHOICE_LABEL: Record<Choice, string> = {
  milk: "Milk tea",
  lime: "Lime tea",
  none: "No tea",
};

export function countTeas(people: Person[]) {
  return {
    milk: people.filter((p) => p.choice === "milk").length,
    lime: people.filter((p) => p.choice === "lime").length,
    waiting: people.filter((p) => p.choice === null).length,
  };
}

/** "5 milk, 3 lime", leaving out whichever is zero. */
export function orderSummary(people: Person[]) {
  const { milk, lime } = countTeas(people);
  return [milk && `${milk} milk`, lime && `${lime} lime`].filter(Boolean).join(", ");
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

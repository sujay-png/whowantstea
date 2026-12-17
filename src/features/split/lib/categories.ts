export const CATEGORIES = [
  {
    id: "food",
    label: "Food",
    words:
      "food breakfast lunch dinner meal meals snack snacks biryani biriyani chicken mutton fish veg nonveg non-veg paneer meals dosa idli parotta thali restaurant cake sweets fruit fruits chips grocery groceries barbecue bbq",
  },
  {
    id: "drinks",
    label: "Drinks",
    words:
      "drink drinks beer beers alcohol liquor wine rum whisky whiskey vodka gin brandy bar booze tea chai coffee juice juices water soda cola coke",
  },
  {
    id: "travel",
    label: "Travel",
    words:
      "travel bus cab taxi auto petrol diesel fuel toll tolls parking train flight driver jeep car van traveller tempo rickshaw uber ola rapido",
  },
  {
    id: "stay",
    label: "Stay",
    words: "stay hotel room rooms resort homestay hostel lodge villa cottage tent tents rent",
  },
  {
    id: "tickets",
    label: "Tickets",
    words:
      "ticket tickets entry entrance pass zipline rafting boating boat safari trek trekking park museum game games bowling movie guide",
  },
  {
    id: "shopping",
    label: "Shopping",
    words: "shopping gift gifts souvenir souvenirs spices clothes tshirt tshirts medicine medicines",
  },
  { id: "other", label: "Other", words: "" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export const isCategory = (value: unknown): value is Category => CATEGORIES.some((c) => c.id === value);

export const categoryLabel = (id: Category) => CATEGORIES.find((c) => c.id === id)!.label;

/** "Bus to Wayanad" is travel. The first word we know decides. */
export function guessCategory(title: string): Category {
  for (const word of title.toLowerCase().split(/[^a-z-]+/)) {
    const match = word && CATEGORIES.find((c) => c.words.split(" ").includes(word));
    if (match) return match.id;
  }
  return "other";
}

import { BedDouble, Bus, Receipt, ShoppingBag, Ticket, Utensils, Wine, type LucideProps } from "lucide-react";
import type { Category } from "../lib/categories";

const ICONS = {
  food: Utensils,
  drinks: Wine,
  travel: Bus,
  stay: BedDouble,
  tickets: Ticket,
  shopping: ShoppingBag,
  other: Receipt,
};

export function CategoryIcon({ category, ...props }: { category: Category } & LucideProps) {
  const Icon = ICONS[category];
  return <Icon aria-hidden {...props} />;
}

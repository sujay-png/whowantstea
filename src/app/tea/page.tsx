import type { Metadata } from "next";
import { TeaPoll } from "@/features/tea/components/tea-poll";

export const metadata: Metadata = {
  title: "Chai time",
  description: "Milk tea, lime tea, black tea or coffee? Tap yours for today.",
};

export default function Page() {
  return <TeaPoll />;
}

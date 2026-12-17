import type { Metadata } from "next";
import { TripList } from "@/features/split/components/trip-list";

export const metadata: Metadata = {
  title: "Trip split",
  description: "Share trip costs and see who pays whom.",
};

export default function Page() {
  return <TripList />;
}

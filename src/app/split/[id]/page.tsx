import type { Metadata } from "next";
import { Suspense } from "react";
import { TripPage } from "@/features/split/components/trip-page";
import { SplitLoading } from "@/features/split/components/split-loading";

export const metadata: Metadata = {
  title: "Trip split",
  description: "See the trip's expenses and who pays whom.",
};

type Props = { params: Promise<{ id: string }> };

async function TripFromUrl({ params }: Props) {
  return <TripPage id={(await params).id} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<SplitLoading />}>
      <TripFromUrl params={params} />
    </Suspense>
  );
}

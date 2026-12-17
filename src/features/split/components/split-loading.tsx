import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SplitLoading({ error }: { error?: string | null }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
      <p role="status" className="max-w-[34ch] text-xl font-semibold">
        {error ?? "Opening the trip book"}
      </p>
      {error && (
        <Button asChild variant="outline">
          <Link href="/split">See all trips</Link>
        </Button>
      )}
    </main>
  );
}

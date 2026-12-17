import { Hills } from "./hills";

/** Sky, hills, and the trip's name. The hills run into the dark green below. */
export function TripHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header>
      <div className="mx-auto w-full max-w-3xl px-5 pt-6 sm:px-8 sm:pt-10">
        <h1 className="display text-5xl break-words sm:text-7xl">{title}</h1>
        {children}
      </div>
      <div className="relative mt-5 -mb-px h-28 sm:h-40">
        <div className="absolute -top-3 left-[70%] size-12 rounded-full bg-[#f6b32f] sm:size-16" />
        <Hills stretch className="relative block h-full w-full" />
      </div>
    </header>
  );
}

import Link from "next/link";
import { Hills } from "@/features/split/components/hills";
import { TeaGlass } from "@/features/tea/components/tea-glass";
import { cn } from "@/lib/utils";

/** To add an app: make its page in src/app, then add a tile here. */
const APPS = [
  {
    href: "/tea",
    name: "Chai time",
    about: "Choose your tea or coffee",
    tile: "bg-milk text-milk-foreground",
    art: (
      <div className="absolute inset-x-0 top-0 bottom-24 flex sm:bottom-32 items-end justify-center gap-5 pb-2">
        <TeaGlass tea="milk" className="h-28 sm:h-40" />
        <TeaGlass tea="lime" className="h-28 sm:h-40" />
        <TeaGlass tea="coffee" className="h-28 sm:h-40" />
      </div>
    ),
  },
  {
    href: "/split",
    name: "Trip split",
    about: "Share trip costs, see who pays whom",
    tile: "bg-hill text-hill-foreground",
    art: (
      <div className="absolute inset-x-0 top-0 bottom-24 bg-[#cfeaf0]">
        <Hills className="absolute inset-x-0 bottom-0 h-full w-full" />
      </div>
    ),
  },
];

export function AppList() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-8 pb-10 sm:px-8 sm:pt-14">
      <h1 className="display text-5xl sm:text-7xl">Office apps</h1>
      <ul className="mt-6 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6">
        {APPS.map((app) => (
          <li key={app.href}>
            <Link
              href={app.href}
              className={cn(
                "relative flex h-64 flex-col justify-end overflow-hidden rounded-[32px] px-6 pb-5 outline-none transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[.99] sm:h-96 sm:px-8 sm:pb-6",
                app.tile,
              )}
            >
              {app.art}
              <span className="display relative text-4xl sm:text-5xl">{app.name}</span>
              <span className="relative mt-1 text-lg">{app.about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

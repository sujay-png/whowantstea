"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageFooter } from "@/components/layout/page-footer";
import { Button } from "@/components/ui/button";
import { callApi, useLive } from "@/lib/use-live";
import { cn } from "@/lib/utils";
import { ExpenseForm } from "../addform/expense-form";
import { PeopleForm } from "../addform/people-form";
import { peopleText } from "../lib/format";
import { balancesOf, rupees, totalSpent } from "../lib/money";
import type { TripAction, TripState } from "../types";
import { ExpenseDetails } from "./expense-details";
import { ExpenseList } from "./expense-list";
import { PeopleList } from "./people-list";
import { SettleUp } from "./settle-up";
import { SplitLoading } from "./split-loading";
import { TripHeader } from "./trip-header";
import { TripSettings } from "./trip-settings";
import { TripSummary } from "./trip-summary";

const TABS = [
  { id: "expenses", label: "Expenses" },
  { id: "settle", label: "Who pays" },
  { id: "people", label: "People" },
  { id: "summary", label: "Summary" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function TripPage({ id }: { id: string }) {
  const router = useRouter();
  const { state, error, act, refresh } = useLive<TripState, TripAction>(`/api/split/${id}`);
  const [chosenTab, setTab] = useState<Tab | null>(null);
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deletingTrip, setDeletingTrip] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (!state) return <SplitLoading error={error} />;

  const { trip, admin } = state;
  const tab = chosenTab ?? (trip.members.length === 0 ? "people" : "expenses");
  const started = trip.expenses.length > 0 || trip.payments.length > 0;
  const me = trip.members.find((m) => m.id === state.me);
  const myBalance = me ? balancesOf(trip).get(me.id)! : 0;
  const open = trip.expenses.find((e) => e.id === openId) ?? null;

  /** For buttons with nowhere of their own to show a problem. */
  async function attempt(action: TripAction) {
    setProblem(await act(action));
  }

  async function deleteTrip() {
    try {
      // Not act(): there is no trip left to show afterwards.
      await callApi(`/api/split/${id}`, {
        method: "POST",
        body: { type: "deleteTrip" } satisfies TripAction,
      });
      router.push("/split");
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <TripHeader
        title={trip.name}
        action={admin && <TripSettings trip={trip} act={act} onDelete={() => setDeletingTrip(true)} />}
      >
        <p className="mt-2 text-lg">
          {trip.expenses.length === 0 ? (
            "Nothing spent yet"
          ) : (
            <strong className="font-semibold">{rupees(totalSpent(trip))} spent</strong>
          )}
          {trip.expenses.length > 0 && ` by ${peopleText(trip.members.length)}`}
        </p>
        {me && started && (
          <p className="text-lg print:hidden">
            {me.name},{" "}
            {myBalance === 0
              ? "you are settled up."
              : `you ${myBalance > 0 ? "get" : "pay"} ${rupees(Math.abs(myBalance))} so far.`}
          </p>
        )}
      </TripHeader>

      <nav aria-label="Trip" className="sticky top-0 z-10 bg-hill text-hill-foreground print:hidden">
        <div className="mx-auto flex w-full max-w-3xl gap-0.5 px-2 pb-2 sm:gap-1 sm:px-6">
          {TABS.map(({ id: tabId, label }) => (
            <button
              key={tabId}
              type="button"
              aria-current={tab === tabId ? "page" : undefined}
              onClick={(event) => {
                setTab(tabId);
                setProblem(null);
                // Start the new tab at its top, with the tabs still in view.
                const headerHeight = event.currentTarget.closest("main")!.firstElementChild!.clientHeight;
                if (window.scrollY > headerHeight) window.scrollTo({ top: headerHeight });
              }}
              className={cn(
                "h-12 flex-auto cursor-pointer rounded-full text-[0.95rem] min-[370px]:text-base sm:flex-1 sm:text-lg font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-hill-foreground",
                tab === tabId ? "bg-paper text-hill" : "hover:bg-hill-foreground/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className="flex grow flex-col bg-paper print:bg-transparent">
        <div className="mx-auto flex w-full max-w-3xl grow flex-col px-5 pt-6 pb-6 sm:px-8">
          {(problem ?? error) && (
            <p
              role="alert"
              className="mb-5 rounded-2xl bg-destructive/10 px-5 py-3 font-medium text-destructive"
            >
              {problem ?? error}
            </p>
          )}

          {tab === "expenses" && (
            <ExpenseList
              trip={trip}
              admin={admin}
              onOpen={(e) => setOpenId(e.id)}
              onGoToPeople={() => setTab("people")}
            />
          )}
          {tab === "settle" && <SettleUp trip={trip} admin={admin} act={act} attempt={attempt} />}
          {tab === "people" && (
            <>
              <PeopleList trip={trip} admin={admin} act={act} />
              {admin && <PeopleForm trip={trip} officeNames={state.officeNames} act={act} />}
            </>
          )}
          {tab === "summary" && <TripSummary trip={trip} />}

          <PageFooter
            admin={admin}
            onAdminChange={refresh}
            className={cn("mt-auto pt-12 print:hidden", admin && tab === "expenses" && "pb-20")}
          />
        </div>
      </div>

      {admin && tab === "expenses" && trip.members.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button
            className="pointer-events-auto hover:bg-primary h-14 w-full max-w-sm text-lg shadow-[0_0_0_6px_var(--paper)]"
            onClick={() => setAdding(true)}
          >
            <Plus aria-hidden strokeWidth={3} />
            Add expense
          </Button>
        </div>
      )}

      {admin ? (
        <ExpenseForm
          key={open?.id ?? "new"}
          trip={trip}
          expense={open}
          open={adding || open !== null}
          onClose={() => {
            setAdding(false);
            setOpenId(null);
          }}
          act={act}
        />
      ) : (
        <ExpenseDetails trip={trip} expense={open} onClose={() => setOpenId(null)} />
      )}

      <ConfirmDialog
        open={deletingTrip}
        onOpenChange={setDeletingTrip}
        title={`Delete ${trip.name}?`}
        description="This deletes all its people, expenses and payments. You can't undo it."
        confirmLabel="Delete trip"
        onConfirm={() => void deleteTrip()}
      />
    </main>
  );
}

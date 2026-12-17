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
import { rupees } from "../lib/money";
import type { TripAction, TripState } from "../types";
import { ExpenseDetails } from "./expense-details";
import { ExpenseList } from "./expense-list";
import { PeopleList } from "./people-list";
import { SettleUp } from "./settle-up";
import { SplitLoading } from "./split-loading";
import { TripHeader } from "./trip-header";

const TABS = [
  { id: "expenses", label: "Expenses" },
  { id: "settle", label: "Who pays" },
  { id: "people", label: "People" },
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
  const total = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
  const tab = chosenTab ?? (trip.members.length === 0 ? "people" : "expenses");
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
      <TripHeader title={trip.name}>
        <p className="mt-2 text-lg">
          {trip.expenses.length === 0 ? (
            "Nothing spent yet"
          ) : (
            <strong className="font-semibold">{rupees(total)} spent</strong>
          )}
          {trip.members.length > 0 &&
            ` by ${trip.members.length} ${trip.members.length === 1 ? "person" : "people"}`}
        </p>
      </TripHeader>

      <nav aria-label="Trip" className="sticky top-0 z-10 bg-hill text-hill-foreground">
        <div className="mx-auto flex w-full max-w-3xl gap-1 px-3 pb-2 sm:px-6">
          {TABS.map(({ id: tabId, label }) => (
            <button
              key={tabId}
              type="button"
              aria-current={tab === tabId ? "page" : undefined}
              onClick={() => {
                setTab(tabId);
                setProblem(null);
              }}
              className={cn(
                "h-12 flex-1 cursor-pointer rounded-full text-lg font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-hill-foreground",
                tab === tabId ? "bg-paper text-hill" : "hover:bg-hill-foreground/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className="flex grow flex-col bg-paper">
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
          {tab === "settle" && <SettleUp trip={trip} admin={admin} act={attempt} />}
          {tab === "people" && (
            <>
              <PeopleList trip={trip} admin={admin} act={act} />
              {admin && <PeopleForm trip={trip} officeNames={state.officeNames} act={act} />}
              {admin && (
                <Button
                  variant="destructive"
                  className="mt-8 self-center"
                  onClick={() => setDeletingTrip(true)}
                >
                  Delete this trip
                </Button>
              )}
            </>
          )}

          <PageFooter
            admin={admin}
            onAdminChange={refresh}
            className={cn("mt-auto pt-12", admin && tab === "expenses" && "pb-20")}
          />
        </div>
      </div>

      {admin && tab === "expenses" && trip.members.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button
            className="pointer-events-auto h-14 w-full max-w-sm text-lg shadow-[0_0_0_6px_var(--paper)]"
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

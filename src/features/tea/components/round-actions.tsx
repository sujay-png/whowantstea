"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { orderSummary, whatsappLink } from "../lib/format";
import type { TeaAction, TeaState } from "../types";

/** What the person making the drinks needs: ask, start, announce, start over. */
export function RoundActions({ state, act }: { state: TeaState; act: (action: TeaAction) => void }) {
  const [confirming, setConfirming] = useState(false);
  const order = orderSummary(state.people);
  const anyAnswers = state.people.some((p) => p.choice !== null);

  function share() {
    const text = state.closed
      ? `It's ready! ${order ? `${order}. ` : ""}Come and get it ☕`
      : `Tea time ☕ Milk tea, lime tea, black tea or coffee? Tap here: ${window.location.origin}/tea`;
    window.open(whatsappLink(text), "_blank", "noopener");
  }

  return (
    <div className="mt-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        {state.closed ? (
          <>
            <Button className="sm:flex-1" onClick={share}>
              <MessageCircle aria-hidden />
              Tell WhatsApp it&apos;s ready
            </Button>
            <Button variant="outline" className="sm:flex-1" onClick={() => act({ type: "reopen" })}>
              Reopen orders
            </Button>
          </>
        ) : (
          <>
            <Button className="sm:flex-1" onClick={share}>
              <MessageCircle aria-hidden />
              Ask on WhatsApp
            </Button>
            <Button variant="outline" className="sm:flex-1" disabled={!order} onClick={() => act({ type: "close" })}>
              Start making drinks
            </Button>
          </>
        )}
      </div>
      {(anyAnswers || state.closed) && (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setConfirming(true)}>
          Start a new round
        </Button>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Start a new round?"
        description="This clears everyone's answer so they can choose again. Names stay on the list."
        confirmLabel="Start new round"
        onConfirm={() => act({ type: "reset" })}
      />
    </div>
  );
}

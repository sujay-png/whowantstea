import { connection } from "next/server";
import { StoreNotConfiguredError } from "@/features/tea/repository/store";
import { NotAllowedError } from "@/features/tea/services/session";
import { applyAction, getTea, TeaError } from "@/features/tea/services/tea-service";
import type { TeaAction, TeaState } from "@/features/tea/types";

async function respond(work: () => Promise<TeaState>) {
  try {
    return Response.json(await work(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof TeaError) return Response.json({ error: error.message }, { status: 400 });
    if (error instanceof NotAllowedError) return Response.json({ error: error.message }, { status: 403 });
    if (error instanceof StoreNotConfiguredError) {
      return Response.json(
        { error: "Connect an Upstash Redis database in Vercel's Storage tab, then redeploy." },
        { status: 503 },
      );
    }
    console.error(error);
    return Response.json({ error: "Couldn't reach the tea list. Try again." }, { status: 500 });
  }
}

export async function GET() {
  await connection(); // always live, never prerendered at build time
  return respond(getTea);
}

export function POST(request: Request) {
  return respond(async () => {
    const action = (await request.json().catch(() => null)) as TeaAction | null;
    if (!action || typeof action !== "object") throw new TeaError("Unknown action.");
    return applyAction(action);
  });
}

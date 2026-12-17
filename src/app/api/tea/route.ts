import { connection } from "next/server";
import { applyAction, getTea } from "@/features/tea/services/tea-service";
import type { TeaAction } from "@/features/tea/types";
import { readJson, respond } from "@/lib/respond";

export async function GET() {
  await connection(); // always live, never prerendered at build time
  return respond(getTea);
}

export function POST(request: Request) {
  return respond(async () => applyAction(await readJson<TeaAction>(request)));
}

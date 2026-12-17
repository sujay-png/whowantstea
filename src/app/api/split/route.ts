import { connection } from "next/server";
import { createTrip, getTrips } from "@/features/split/services/split-service";
import { readJson, respond } from "@/lib/respond";

export async function GET() {
  await connection(); // always live, never prerendered at build time
  return respond(getTrips);
}

export function POST(request: Request) {
  return respond(async () => createTrip((await readJson<{ name?: string }>(request)).name));
}

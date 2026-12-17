import { changeTrip, getTrip } from "@/features/split/services/split-service";
import type { TripAction } from "@/features/split/types";
import { readJson, respond } from "@/lib/respond";

type Context = { params: Promise<{ id: string }> };

export function GET(_request: Request, { params }: Context) {
  return respond(async () => getTrip((await params).id));
}

export function POST(request: Request, { params }: Context) {
  return respond(async () => changeTrip((await params).id, await readJson<TripAction>(request)));
}

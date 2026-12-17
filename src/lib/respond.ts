import "server-only";
import { NotAllowedError, UserError } from "./errors";
import { StoreNotConfiguredError } from "./redis";

/** Runs an API route's work and turns any problem into a message people can read. */
export async function respond(work: () => Promise<unknown>) {
  try {
    return Response.json(await work(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof UserError) return Response.json({ error: error.message }, { status: 400 });
    if (error instanceof NotAllowedError) return Response.json({ error: error.message }, { status: 403 });
    if (error instanceof StoreNotConfiguredError) {
      return Response.json(
        { error: "Connect an Upstash Redis database in Vercel's Storage tab, then redeploy." },
        { status: 503 },
      );
    }
    console.error(error);
    return Response.json({ error: "Couldn't reach the server. Try again." }, { status: 500 });
  }
}

export async function readJson<T>(request: Request): Promise<T> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new UserError("Unknown action.");
  return body as T;
}

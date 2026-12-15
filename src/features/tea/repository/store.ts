import "server-only";

/**
 * The few Redis hash commands this app needs, sent to Upstash over REST.
 * With no database configured, `next dev` / a local `next start` keeps
 * everything in memory so the app runs straight away.
 */
type Command =
  | ["HGETALL", string]
  | ["HSET", string, string, string]
  | ["HSETNX", string, string, string]
  | ["HDEL", string, string]
  | ["INCR", string]
  | ["EXPIRE", string, number]
  | ["DEL", string];

export class StoreNotConfiguredError extends Error {}

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const globalStore = globalThis as unknown as { teaMemory?: Map<string, Map<string, string>> };
const memory = (globalStore.teaMemory ??= new Map());

function runInMemory([name, key, field, value]: Command): unknown {
  switch (name) {
    case "HGETALL":
      return [...(memory.get(key) ?? [])].flat();
    case "HSET":
      if (!memory.has(key)) memory.set(key, new Map());
      return memory.get(key)!.set(String(field), String(value));
    case "HSETNX":
      if (memory.get(key)?.has(String(field))) return 0;
      runInMemory(["HSET", key, String(field), String(value)]);
      return 1;
    case "INCR": {
      const next = Number(memory.get(key)?.get("n") ?? 0) + 1;
      runInMemory(["HSET", key, "n", String(next)]);
      return next;
    }
    case "HDEL":
      return memory.get(key)?.delete(String(field));
    case "DEL":
      return memory.delete(key);
    case "EXPIRE":
      return 1;
  }
}

export async function run(commands: Command[]): Promise<unknown[]> {
  if (!url || !token) {
    // Serverless functions don't share memory, so never pretend that they do.
    if (process.env.VERCEL) throw new StoreNotConfiguredError();
    return commands.map(runInMemory);
  }

  const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Redis responded with ${response.status}`);

  const results = (await response.json()) as { result?: unknown; error?: string }[];
  return results.map(({ result, error }) => {
    if (error) throw new Error(`Redis: ${error}`);
    return result;
  });
}

/** Redis returns a hash as a flat [field, value, field, value] list. */
export function toMap(flat: unknown): Map<string, string> {
  const list = (flat as string[] | null) ?? [];
  const map = new Map<string, string>();
  for (let i = 0; i < list.length; i += 2) map.set(list[i], list[i + 1]);
  return map;
}

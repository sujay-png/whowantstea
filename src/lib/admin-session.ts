import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cookieOptions } from "./cookie-options";
import { NotAllowedError } from "./errors";
import { run } from "./redis";

const ADMIN_COOKIE = "chai-admin";
const MAX_TRIES = 10;
const TRIES_WINDOW = 15 * 60;

/* One admin for every app: whoever knows ADMIN_PASSWORD. Changing it signs every admin out. */

const sign = (password: string) => createHmac("sha256", password).update("chai-time-admin").digest("hex");
const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function readAdmin() {
  const password = process.env.ADMIN_PASSWORD;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(password && value && /^[0-9a-f]{64}$/.test(value) && same(value, sign(password)));
}

/** Resolves to what went wrong, or null when signed in. */
export async function signInAdmin(attempt: string): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return process.env.VERCEL
      ? "Add ADMIN_PASSWORD in Vercel's Environment Variables, then redeploy."
      : "Add ADMIN_PASSWORD to .env.local, then restart.";
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const key = `tea:tries:${ip}`;
  const [tries] = await run([
    ["INCR", key],
    ["EXPIRE", key, TRIES_WINDOW],
  ]);
  if (Number(tries) > MAX_TRIES) return "Too many tries. Wait 15 minutes.";
  if (!same(sign(attempt), sign(password))) return "That password isn't right.";

  await run([["DEL", key]]);
  (await cookies()).set(ADMIN_COOKIE, sign(password), cookieOptions);
  return null;
}

export async function signOutAdmin() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function requireAdmin() {
  if (!(await readAdmin())) throw new NotAllowedError("Only the admin can do that.");
}

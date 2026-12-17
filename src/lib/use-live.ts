"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const REFRESH_MS = 10_000;

export async function callApi<T>(url: string, init?: { method: string; body?: unknown }): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init && { method: init.method, body: JSON.stringify(init.body ?? {}) });
  } catch {
    throw new Error("Can't connect. Check your internet and try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error ?? "Something went wrong. Try again.");
  return body;
}

/** Keeps a page in step with the server while its tab is visible. */
export function useLive<State, Action>(url: string) {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Bumped by every action so a slower, older response never overwrites a newer one.
  const version = useRef(0);

  const refresh = useCallback(async () => {
    const startedAt = version.current;
    try {
      const next = await callApi<State>(url);
      if (startedAt !== version.current) return;
      setState(next);
      setError(null);
    } catch (e) {
      if (startedAt === version.current) setError((e as Error).message);
    }
  }, [url]);

  /** Resolves to an error message, or null when it worked. */
  const act = useCallback(
    async (action: Action): Promise<string | null> => {
      const mine = ++version.current;
      try {
        const next = await callApi<State>(url, { method: "POST", body: action });
        if (mine === version.current) setState(next);
        return null;
      } catch (e) {
        return (e as Error).message;
      }
    },
    [url],
  );

  useEffect(() => {
    const tick = () => {
      if (!document.hidden) void refresh();
    };
    tick();
    const timer = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh]);

  return { state, error, act, refresh };
}

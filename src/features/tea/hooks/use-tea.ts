"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TeaAction, TeaState } from "../types";

const ACTIVE_MS = 3_000;
const IDLE_MS = 30_000;
const IDLE_AFTER_MS = 3 * 60_000;
const OFFLINE = "Can't connect. Check your internet and try again.";

async function request(action?: TeaAction): Promise<TeaState> {
  let response: Response;
  try {
    response = await fetch("/api/tea", action && { method: "POST", body: JSON.stringify(action) });
  } catch {
    throw new Error(OFFLINE);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error ?? "Something went wrong. Try again.");
  return body;
}

/** Shows the change straight away, before the server confirms it. */
function preview(state: TeaState, action: TeaAction): TeaState {
  switch (action.type) {
    case "choose":
      return {
        ...state,
        people: state.people.map((p) => (p.id === action.id ? { ...p, choice: action.choice } : p)),
      };
    case "release":
      return { ...state, me: null };
    case "remove":
      return { ...state, people: state.people.filter((p) => p.id !== action.id) };
    case "close":
      return { ...state, closed: true };
    case "reopen":
      return { ...state, closed: false };
    case "reset":
      return { ...state, closed: false, people: state.people.map((p) => ({ ...p, choice: null })) };
    default:
      return state;
  }
}

export function useTea() {
  const [state, setState] = useState<TeaState | null>(null);
  const [offline, setOffline] = useState<string | null>(null); // clears on the next good poll
  const [rejected, setRejected] = useState<string | null>(null); // stays until the next action
  // Bumped by every action so a slower, older response never overwrites a newer one.
  const version = useRef(0);
  const lastActivity = useRef(0);

  const refresh = useCallback(async () => {
    const startedAt = version.current;
    try {
      const next = await request();
      if (startedAt !== version.current) return;
      setState((current) => {
        if (JSON.stringify(current) === JSON.stringify(next)) return current;
        lastActivity.current = Date.now();
        return next;
      });
      setOffline(null);
    } catch (e) {
      if (startedAt === version.current) setOffline((e as Error).message);
    }
  }, []);

  /** Resolves to an error message, or null when it worked. */
  const act = useCallback(
    async (action: TeaAction): Promise<string | null> => {
      const mine = ++version.current;
      lastActivity.current = Date.now();
      setRejected(null);
      setState((current) => current && preview(current, action));
      try {
        const next = await request(action);
        if (mine === version.current) setState(next);
        return null;
      } catch (e) {
        const message = (e as Error).message;
        if (mine === version.current) {
          await refresh(); // undo the preview
          // The add and login forms show their own errors.
          if (action.type !== "add" && action.type !== "login") setRejected(message);
        }
        return message;
      }
    },
    [refresh],
  );

  // Poll quickly while people are voting, slowly once it goes quiet, never in a hidden tab.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const loop = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      await refresh();
      if (stopped) return;
      clearTimeout(timer);
      const idle = Date.now() - lastActivity.current > IDLE_AFTER_MS;
      timer = setTimeout(loop, idle ? IDLE_MS : ACTIVE_MS);
    };
    const wake = () => {
      if (document.hidden) return;
      lastActivity.current = Date.now();
      void loop();
    };
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [refresh]);

  return { state, error: rejected ?? offline, act };
}

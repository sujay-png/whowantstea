"use client";

import { useSyncExternalStore } from "react";

const KEY = "chai-time:me";
const listeners = new Set<() => void>();
let fallback: string | null = null; // used when the browser blocks storage

function read() {
  try {
    return localStorage.getItem(KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

export function setMyId(id: string | null) {
  fallback = id;
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((listener) => listener());
}

/** Who this phone or laptop belongs to. */
export function useMyId() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => null,
  );
}

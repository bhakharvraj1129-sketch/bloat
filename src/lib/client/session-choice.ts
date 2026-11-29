"use client";
import { useCallback, useSyncExternalStore } from "react";

// A screen choice (for example History's Chart or Calendar) kept for this browser tab only, so Back from a
// day returns to the same view. Only the choice is stored, never any health data. If storage is blocked
// (private window), the choice still works until the page is closed.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    const v = sessionStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    /* storage blocked: fall back to memory */
  }
  return memory.get(key) ?? null;
}

export function useSessionChoice<T extends string>(key: string, initial: T, allowed: readonly T[]): [T, (v: T) => void] {
  const subscribe = useCallback((cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, []);
  const value = useSyncExternalStore(subscribe, () => {
    const v = read(key);
    return v !== null && (allowed as readonly string[]).includes(v) ? (v as T) : initial;
  }, () => initial);
  const set = useCallback((v: T) => {
    memory.set(key, v);
    try { sessionStorage.setItem(key, v); } catch { /* memory only */ }
    listeners.forEach((l) => l());
  }, [key]);
  return [value, set];
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiFailure, checkSaved, newKey } from "./api";

export type Load<T> = { data: T | null; error: ApiFailure | null; loading: boolean; reload: () => void };

export function useLoad<T>(path: string | null): Load<T> {
  const [state, setState] = useState<{ key: string | null; data: T | null; error: ApiFailure | null }>({ key: null, data: null, error: null });
  const [tick, setTick] = useState(0);
  const key = path ? `${path}#${tick}` : null;
  useEffect(() => {
    if (!path || !key) return;
    const request = new AbortController();
    let alive = true;
    api<T>("GET", path, undefined, { signal: request.signal })
      .then((data) => { if (alive) setState({ key, data, error: null }); })
      .catch((e) => { if (alive) setState((s) => ({ key, data: s.data, error: e instanceof ApiFailure ? e : new ApiFailure(0, "ERROR", "Something went wrong.", null, null) })); });
    return () => { alive = false; request.abort(); };
  }, [path, key]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  // Loading is worked out from what was asked for and what has arrived; earlier data stays on screen meanwhile.
  const loading = key !== null && state.key !== key;
  return { data: state.data, error: loading ? null : state.error, loading, reload };
}

export type SaveState = "idle" | "saving" | "saved" | "error" | "unknown";

/**
 * A save that tells the truth: "Saving…" until the server confirms, "Saved" only after it does,
 * and "Check save status" when the reply was lost. Retrying reuses the same key, so nothing is
 * ever saved twice.
 */
export function useSave<T = unknown>() {
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<ApiFailure | null>(null);
  const keyRef = useRef<string>(newKey());
  const lastRef = useRef<(() => Promise<T>) | null>(null);
  const active = useRef(false);

  const run = useCallback(async (method: string, path: string, body?: unknown, opts: { ifMatch?: number; form?: FormData } = {}): Promise<T | null> => {
    if (active.current) return null;
    active.current = true;
    const key = keyRef.current;
    const attempt = () => api<T>(method, path, body, { ...opts, key });
    lastRef.current = attempt;
    setState("saving"); setError(null);
    try {
      const out = await attempt();
      setState("saved");
      keyRef.current = newKey();
      return out;
    } catch (e) {
      const f = e instanceof ApiFailure ? e : new ApiFailure(0, "ERROR", "Something went wrong. Nothing was saved.", null, key);
      setError(f);
      setState(f.unknownOutcome ? "unknown" : "error");
      if (!f.unknownOutcome) keyRef.current = newKey();
      return null;
    } finally { active.current = false; }
  }, []);

  /**
   * After a lost reply: ask the server, and send again with the same key if it was not saved.
   * `ok` is true only when the server has confirmed the save.
   */
  const check = useCallback(async (): Promise<{ ok: boolean; value: T | null }> => {
    if (active.current) return { ok: false, value: null };
    active.current = true;
    setState("saving");
    try {
      const status = await checkSaved(keyRef.current);
      if (status.saved) { setState("saved"); keyRef.current = newKey(); return { ok: true, value: (status.response ?? null) as T | null }; }
      if (lastRef.current) {
        const out = await lastRef.current();
        setState("saved"); keyRef.current = newKey();
        return { ok: true, value: out };
      }
      setState("error");
      return { ok: false, value: null };
    } catch (e) {
      const f = e instanceof ApiFailure ? e : null;
      setError(f);
      setState(f?.unknownOutcome ? "unknown" : "error");
      if (f && !f.unknownOutcome) keyRef.current = newKey();
      return { ok: false, value: null };
    } finally { active.current = false; }
  }, []);

  const reset = useCallback(() => { setState("idle"); setError(null); keyRef.current = newKey(); lastRef.current = null; }, []);
  return { state, error, run, check, reset, saving: state === "saving" };
}

/** The current time, refreshed on an interval, for timers on screen. */
export function useNow(everyMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
}

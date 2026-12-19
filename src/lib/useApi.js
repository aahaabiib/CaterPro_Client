"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

/**
 * Fetches data on mount / when deps change.
 * Returns { data, loading, error, reload }.
 */
export function useApi(path, params, { auth = true, enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const key = JSON.stringify([path, params]);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    if (!enabled || !path) return;
    const id = ++reqId.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api.get(path, params, { auth });
      if (id === reqId.current) setState({ data, loading: false, error: null });
    } catch (e) {
      if (id === reqId.current) setState({ data: null, loading: false, error: e.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, auth, enabled]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return { ...state, reload: load };
}

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "./api";

export const quoteRefreshMs = 5_000;

export default function useDashboardData(path, refreshOnNavigation = true, pollMs = 0) {
  const location = useLocation();
  const key = refreshOnNavigation ? location.key : null;
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    let timer;

    const refresh = async () => {
      try {
        const { data } = await api.get(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ key, path, attempt, data });
      } catch {
        if (!controller.signal.aborted) {
          setResult((previous) => {
            const sameRequest = previous?.key === key && previous.path === path && previous.attempt === attempt;
            return sameRequest && previous.data !== undefined
              ? { ...previous, stale: true }
              : { key, path, attempt, error: true };
          });
        }
      } finally {
        if (pollMs && !controller.signal.aborted) timer = setTimeout(refresh, pollMs);
      }
    };
    refresh();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, key, attempt, pollMs]);

  const current = result?.key === key && result.path === path && result.attempt === attempt;
  return {
    ...(current ? result : { loading: Boolean(path) }),
    retry: () => setAttempt((count) => count + 1),
  };
}

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "./api";

export default function useDashboardData(path, refreshOnNavigation = true) {
  const location = useLocation();
  const key = refreshOnNavigation ? location.key : null;
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get(path, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ key, path, attempt, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key, path, attempt, error: true });
      });
    return () => controller.abort();
  }, [path, key, attempt]);

  const current = result?.key === key && result.path === path && result.attempt === attempt;
  return {
    ...(current ? result : { loading: true }),
    retry: () => setAttempt((count) => count + 1),
  };
}

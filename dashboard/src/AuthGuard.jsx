import React, { useEffect, useState } from "react";
import api from "./api";

function AuthGuard({ children }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/verify-token", { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setUser(data.user);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.response?.status !== 401) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (error) {
    return (
      <div role="alert">
        <p>Unable to verify your session. Please try again.</p>
        <button type="button" onClick={() => {
          setError(false);
          setAttempt((count) => count + 1);
        }}>Try again</button>
      </div>
    );
  }

  if (!user) return <p role="status">Verifying login...</p>;

  return children(user);
}

export default AuthGuard;

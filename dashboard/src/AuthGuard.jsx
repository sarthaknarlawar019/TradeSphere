import React, { useEffect, useState } from "react";

function AuthGuard({ children }) {
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const response = await fetch("http://localhost:3002/verify-token", {
          credentials: "include",
        });

        if (response.ok) {
          setAuthorized(true);
        } else {
          window.location.replace("http://localhost:3001/login");
        }
      } catch {
        window.location.replace("http://localhost:3001/login");
      }
    };

    verify();
  }, []);

  if (!authorized) return <p>Verifying login...</p>;

  return children;
}

export default AuthGuard;

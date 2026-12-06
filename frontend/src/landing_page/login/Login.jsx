import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import { apiUrl, dashboardUrl } from "../../config";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { state } = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);

    const requestOptions = { withCredentials: true, timeout: 15000 };
    try {
      await axios.post(
        `${apiUrl}/login`,
        { email, password },
        requestOptions
      );
    } catch (err) {
      setError(err.response?.data?.message || `Unable to reach the TradeSphere API at ${apiUrl}. Try again once the backend is running.`);
      setSubmitting(false);
      return;
    }

    try {
      await axios.get(`${apiUrl}/verify-token`, requestOptions);
      window.location.replace(dashboardUrl);
    } catch (err) {
      setError(err.response?.status === 401
        ? "Your sign-in cookie could not be saved. Allow cookies for TradeSphere and try again."
        : "Unable to confirm your TradeSphere session. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center p-4 p-md-5 mt-4">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="text-center mb-4">
            <h1 className="fs-2">Welcome Back to TradeSphere</h1>
            <p className="text-muted mt-3">
              Login to access your trading dashboard.
            </p>
          </div>

          <div className="border rounded-3 p-4 p-md-5">
            <form onSubmit={handleSubmit}>
              {error && <p className="text-danger" role="alert">{error}</p>}
              {!error && state?.signedUp && (
                <p className="text-success" role="status">Account created. Log in to continue.</p>
              )}
              <div className="mb-3">
                <label className="form-label" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2" disabled={submitting}>
                {submitting ? "Logging in…" : "Login"}
              </button>
            </form>

            <p className="text-center text-muted mt-4 mb-0">
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

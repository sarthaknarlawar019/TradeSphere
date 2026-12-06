import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { apiUrl } from "../../config";

function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${apiUrl}/signup`, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      }, { timeout: 15000 });

      navigate("/login", { replace: true, state: { signedUp: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reach TradeSphere. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center p-4 p-md-5 mt-4">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="text-center mb-4">
            <h1 className="fs-2">Open a TradeSphere account</h1>
            <p className="text-muted mt-3">
              Start investing and trading with a simple and secure platform.
            </p>
          </div>

          <div className="border rounded-3 p-4 p-md-5">
            <form onSubmit={handleSubmit}>
              {error && <p className="text-danger" role="alert">{error}</p>}
              <div className="mb-3">
                <label className="form-label" htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  name="name"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="signup-email">Email Address</label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="signup-password">Password</label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  name="password"
                  className="form-control"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="signup-confirm-password">Confirm Password</label>
                <input
                  id="signup-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2" disabled={submitting}>
                {submitting ? "Creating account…" : "Create Account"}
              </button>
            </form>

            <p className="text-center text-muted mt-4 mb-0">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;

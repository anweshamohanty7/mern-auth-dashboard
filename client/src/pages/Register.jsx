import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, UserRound, ArrowRight, Check } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { authApi } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");

    setBusy(true);
    try {
      await authApi.register({ name: form.name, email: form.email, password: form.password });
      navigate("/verify-email", { state: { email: form.email } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="A few details and you're ready to get started.">
      <form className="auth-form" onSubmit={submit}>
        <Field label="Full name" placeholder="e.g. Alex Morgan" name="name" value={form.name} onChange={update} icon={UserRound} autoComplete="name" required />
        <Field label="Email address" placeholder="you@example.com" name="email" value={form.email} onChange={update} icon={Mail} type="email" autoComplete="email" required />
        <Field label="Password" placeholder="At least 8 characters" name="password" value={form.password} onChange={update} icon={Lock} type="password" autoComplete="new-password" required />
        <Field label="Confirm password" placeholder="Re-enter your password" name="confirmPassword" value={form.confirmPassword} onChange={update} icon={Lock} type="password" autoComplete="new-password" required />
        <div className="password-hint"><Check size={14} /> Use at least 8 characters for a stronger password.</div>
        {error && <div className="alert error">{error}</div>}
        <button className="primary-button" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}

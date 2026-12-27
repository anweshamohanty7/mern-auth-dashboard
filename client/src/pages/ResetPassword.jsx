import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, ArrowRight } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { authApi } from "../api";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: location.state?.email || "", otp: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(""); setMessage("");
    if (form.newPassword.length < 8) return setError("Password must be at least 8 characters.");
    if (form.newPassword !== form.confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const data = await authApi.resetPassword({ email: form.email, otp: form.otp, newPassword: form.newPassword });
      setMessage(data.message);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Enter your reset code and create a new password.">
      <form className="auth-form" onSubmit={submit}>
        <Field label="Email address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required />
        <Field label="6-digit reset code" value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })} placeholder="Enter code" inputMode="numeric" maxLength={6} required />
        <Field label="New password" icon={Lock} type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="At least 8 characters" required />
        <Field label="Confirm new password" icon={Lock} type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Re-enter password" required />
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <button className="primary-button" disabled={busy}>{busy ? "Updating…" : "Update password"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}

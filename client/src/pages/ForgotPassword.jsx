import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { authApi } from "../api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const data = await authApi.forgotPassword({ email });
      setMessage(data.message);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Reset your password" subtitle="We'll send a one-time code to your registered email.">
      <form className="auth-form" onSubmit={submit}>
        <Field label="Email address" placeholder="you@example.com" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <button className="primary-button" disabled={busy}>{busy ? "Sending code…" : "Send reset code"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Have a reset code? <Link to="/reset-password" state={{ email }}>Enter it here</Link></p>
      <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}

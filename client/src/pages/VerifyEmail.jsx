import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MailCheck, ArrowRight } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { authApi } from "../api";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function verify(event) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const data = await authApi.verifyEmail({ email, otp });
      setMessage(data.message);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function resend() {
    setError(""); setMessage("");
    try {
      const data = await authApi.resendVerification({ email });
      setMessage(data.message);
    } catch (err) { setError(err.message); }
  }

  return (
    <AuthLayout title="Check your inbox" subtitle="Enter the 6-digit code we sent to your email address.">
      <div className="icon-bubble"><MailCheck size={24} /></div>
      <form className="auth-form" onSubmit={verify}>
        <Field label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
        <Field label="Verification code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter 6-digit code" inputMode="numeric" maxLength={6} required />
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <button className="primary-button" disabled={busy || otp.length !== 6}>{busy ? "Verifying…" : "Verify email"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Didn't receive a code? <button className="text-button" onClick={resend} type="button">Send it again</button></p>
      <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}

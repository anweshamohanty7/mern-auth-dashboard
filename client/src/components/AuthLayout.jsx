import { ArrowUpRight, ShieldCheck, Sparkles, Zap } from "lucide-react";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="brand brand-light"><span className="brand-mark">N</span> northstar</div>
        <div className="visual-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR SPACE, IN FOCUS</div>
          <h1>Make room for<br /><span>great work.</span></h1>
          <p>A calmer place to organise your day, keep your momentum, and make progress that matters.</p>
          <div className="visual-stats">
            <div><strong>01</strong><span>One clear workspace</span></div>
            <div><strong>∞</strong><span>Room to grow</span></div>
          </div>
        </div>
        <div className="visual-footer"><ShieldCheck size={16} /> Private by design <span>·</span> Built for focus</div>
        <div className="decor decor-one" /><div className="decor decor-two" />
      </section>

      <section className="auth-panel">
        <div className="mobile-brand brand"><span className="brand-mark">N</span> northstar</div>
        <div className="auth-card">
          <div className="auth-heading">
            <div className="eyebrow dark"><Zap size={13} /> NORTHSTAR WORKSPACE</div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          {children}
          <div className="auth-legal">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</div>
        </div>
        <div className="panel-bottom">© 2026 Northstar Workspace <span>·</span> Made for your next big thing <ArrowUpRight size={13} /></div>
      </section>
    </main>
  );
}

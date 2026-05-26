import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../utils/api";

type FieldErrors = { email?: string; password?: string; form?: string; };

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const emailTrimmed = email.trim();

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!emailTrimmed) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) next.email = "Enter a valid email address (e.g. name@company.com).";
    if (!password) next.password = "Enter your password.";
    return next;
  };

  const clientErrors = useMemo(() => validate(), [emailTrimmed, password]);
  const showEmailError = touched.email && !!clientErrors.email;
  const showPasswordError = touched.password && !!clientErrors.password;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const v = validate();
    if (v.email || v.password) { setErrors(v); requestAnimationFrame(() => errorSummaryRef.current?.focus()); return; }
    setErrors({});
    setSubmitting(true);
    try { await login(emailTrimmed, password); nav("/dashboard"); }
    catch (err: unknown) { const msg = err instanceof ApiError ? err.message : "Login failed. Try again."; setErrors({ form: msg }); requestAnimationFrame(() => errorSummaryRef.current?.focus()); }
    finally { setSubmitting(false); }
  };

  useEffect(() => { if (errors.form) setErrors((s) => ({ ...s, form: undefined })); }, [email, password]);

  const emailDescribedBy = ["email-help", showEmailError ? "email-error" : ""].filter(Boolean).join(" ");
  const passwordDescribedBy = ["password-help", showPasswordError ? "password-error" : ""].filter(Boolean).join(" ");

  return (
    <div style={S.page}>
      <style>{css}</style>

      {/* Top strip */}
      <div style={S.topStrip}>
        <div style={S.stripLogo} aria-hidden="true">LB</div>
        <span style={S.stripName}>LeaveBase</span>
        <span style={S.stripSep}>·</span>
        <span style={S.stripTag}>Staff Leave Portal</span>
      </div>

      {/* Centred card */}
      <div style={S.centreWrap}>
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={S.cardIcon} aria-hidden="true">🔐</div>
            <div>
              <div style={S.cardTitle}>Sign in to LeaveBase</div>
              <div style={S.cardSub}>Use your company email to continue</div>
            </div>
          </div>

          {(errors.form || showEmailError || showPasswordError) && (
            <div ref={errorSummaryRef} tabIndex={-1} style={S.alertError}
              role="alert" aria-live="assertive" data-cy="login-error-summary">
              <div style={{ fontWeight: 900, marginBottom: 6 }}>There's a problem</div>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {errors.form && <li>{errors.form}</li>}
                {showEmailError && <li>{clientErrors.email}</li>}
                {showPasswordError && <li>{clientErrors.password}</li>}
              </ul>
            </div>
          )}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }} noValidate>
            <div style={S.field}>
              <label style={S.label} htmlFor="email">Email address</label>
              <input id="email" value={email} onChange={e => setEmail(e.target.value)}
                onBlur={() => setTouched(s => ({ ...s, email: true }))}
                type="email" inputMode="email" autoComplete="email" required
                placeholder="name@company.com" style={{ ...S.input, ...(showEmailError ? S.inputErr : {}) }}
                aria-invalid={showEmailError ? "true" : "false"} aria-describedby={emailDescribedBy}
                data-cy="email" />
              <div id="email-help" style={S.help}>Use your company email address.</div>
              {showEmailError && <div id="email-error" style={S.fieldErr} role="alert">{clientErrors.email}</div>}
            </div>

            <div style={S.field}>
              <label style={S.label} htmlFor="password">Password</label>
              <input id="password" value={password} onChange={e => setPassword(e.target.value)}
                onBlur={() => setTouched(s => ({ ...s, password: true }))}
                type="password" autoComplete="current-password" required
                placeholder="••••••••" style={{ ...S.input, ...(showPasswordError ? S.inputErr : {}) }}
                aria-invalid={showPasswordError ? "true" : "false"} aria-describedby={passwordDescribedBy}
                data-cy="password" />
              <div id="password-help" style={S.help}>Enter the password for your account.</div>
              {showPasswordError && <div id="password-error" style={S.fieldErr} role="alert">{clientErrors.password}</div>}
            </div>

            <button type="submit" disabled={submitting} style={S.submit} data-cy="login-submit">
              {submitting ? "Signing in…" : "Sign in →"}
            </button>
          </form>

          <div style={S.footer}>
            <div style={S.footerRoles}>
              <span style={S.roleTag}>Employee</span>
              <span style={S.roleTag}>Manager</span>
              <span style={S.roleTag}>Admin</span>
            </div>
            <div style={S.footerNote}>For access issues, contact your system administrator.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const css = `
@media(max-width:520px){
  .login-card{ padding: 24px 16px !important; }
}
:focus-visible{ outline: 3px solid rgba(99,102,241,0.85); outline-offset: 3px; }
@media(prefers-reduced-motion:reduce){ *{ transition: none !important; } }
`;

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#f5f3ff", color: "#1e1b4b", fontFamily: "system-ui,-apple-system,sans-serif", display: "flex", flexDirection: "column" },
  topStrip: { background: "#1e1b4b", padding: "12px 24px", display: "flex", alignItems: "center", gap: 10 },
  stripLogo: { width: 30, height: 30, borderRadius: 7, background: "linear-gradient(135deg,#818cf8,#6366f1)", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 900, color: "#fff", flexShrink: 0 },
  stripName: { fontWeight: 800, fontSize: 14, color: "#fff" },
  stripSep: { color: "rgba(255,255,255,0.3)", fontSize: 14 },
  stripTag: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  centreWrap: { flex: 1, display: "grid", placeItems: "center", padding: "32px 16px" },
  card: { width: "100%", maxWidth: 440, background: "#ffffff", border: "1px solid #e0e0ff", borderRadius: 16, padding: "32px 32px", boxShadow: "0 8px 32px rgba(99,102,241,0.10)" },
  cardHead: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid #f0efff" },
  cardIcon: { fontSize: 28, flexShrink: 0 },
  cardTitle: { fontSize: 18, fontWeight: 800, color: "#1e1b4b", letterSpacing: "-0.3px" },
  cardSub: { fontSize: 13, color: "#64748b", marginTop: 3 },
  alertError: { border: "1px solid #fecaca", background: "#fef2f2", color: "#991b1b", borderRadius: 10, padding: "12px 14px", marginBottom: 16, outline: "none", fontSize: 13 },
  field: { display: "grid", gap: 6 },
  label: { fontSize: 13, fontWeight: 700, color: "#374151" },
  input: { padding: "11px 14px", border: "1px solid #c7d2fe", borderRadius: 8, outline: "none", fontSize: 14, background: "#fafbff", color: "#1e1b4b", width: "100%", boxSizing: "border-box" as const },
  inputErr: { borderColor: "#fca5a5" },
  help: { fontSize: 12, color: "#94a3b8" },
  fieldErr: { fontSize: 12, color: "#dc2626", fontWeight: 700 },
  submit: { padding: "13px", borderRadius: 8, border: "none", background: "#6366f1", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "background 120ms", marginTop: 4 },
  footer: { marginTop: 24, paddingTop: 20, borderTop: "1px solid #f0efff" },
  footerRoles: { display: "flex", gap: 8, marginBottom: 12 },
  roleTag: { padding: "4px 10px", borderRadius: 6, background: "#eef2ff", color: "#6366f1", fontSize: 12, fontWeight: 700 },
  footerNote: { fontSize: 12, color: "#94a3b8" },
};

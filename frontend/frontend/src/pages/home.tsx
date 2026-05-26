import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="hp">
      <style>{css}</style>

      <a className="hp-skip" href="#main">Skip to main content</a>

      <header className="hp-nav" role="banner">
        <div className="hp-navInner">
          <div className="hp-brand">
            <div className="hp-logo" aria-hidden="true"><span>LB</span></div>
            <div>
              <div className="hp-co">LeaveBase</div>
              <div className="hp-tg">Staff Leave Portal</div>
            </div>
          </div>
          <Link className="hp-signIn" to="/login" aria-label="Sign in to LeaveBase">Sign in</Link>
        </div>
      </header>

      <main id="main" role="main" tabIndex={-1}>

        {/* Dark full-width hero */}
        <section className="hp-hero" aria-labelledby="hp-title">
          <div className="hp-heroInner">
            <div className="hp-badge">Staff portal · Internal only</div>
            <h1 id="hp-title" className="hp-h1">Leave, handled.<br/><span className="hp-accent">Your team, covered.</span></h1>
            <p className="hp-sub">LeaveBase gives everyone in your organisation a clear, role-based view of leave. Request, approve, and report from one place.</p>
            <div className="hp-ctas">
              <Link className="hp-ctaPrimary" to="/login">Get started</Link>
              <a className="hp-ctaGhost" href="#roles">See how it works</a>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <div className="hp-strip" aria-label="Portal highlights">
          {[
            { n: "3", label: "User roles" },
            { n: "JWT", label: "Auth method" },
            { n: "Live", label: "Status tracking" },
            { n: "Full", label: "Audit support" },
          ].map(s => (
            <div className="hp-stripItem" key={s.label}>
              <div className="hp-stripN">{s.n}</div>
              <div className="hp-stripL">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Role cards */}
        <section id="roles" className="hp-roles" aria-labelledby="roles-title">
          <div className="hp-rolesInner">
            <h2 id="roles-title" className="hp-rolesTitle">One system, three roles</h2>
            <p className="hp-rolesSub">LeaveBase routes you to the right dashboard as soon as you log in. All business rules, balances, and approval logic run on the server.</p>
            <div className="hp-roleGrid" role="list">
              {[
                { icon: "👤", role: "Employee", text: "Check your balance, submit leave requests, and cancel bookings when plans change.", tag: "role=employee" },
                { icon: "👥", role: "Manager", text: "Review pending requests from your team, approve or decline, and run workload reports.", tag: "role=manager" },
                { icon: "⚙", role: "Admin", text: "Create and manage staff accounts, link employees to managers, and view company-wide leave data.", tag: "role=admin" },
              ].map(r => (
                <div className="hp-roleCard" key={r.role} role="listitem">
                  <div className="hp-roleIcon" aria-hidden="true">{r.icon}</div>
                  <div className="hp-roleTag">{r.tag}</div>
                  <div className="hp-roleName">{r.role}</div>
                  <p className="hp-roleText">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="hp-footer" role="contentinfo">
        <div className="hp-footerInner">
          <span className="hp-footerBrand">LeaveBase</span>
          <span className="hp-footerMid">Staff Leave Portal</span>
          <span className="hp-footerCopy">© {new Date().getFullYear()} · Internal portal</span>
        </div>
      </footer>
    </div>
  );
}

const css = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
.hp{min-height:100vh;background:#fafaf9;color:#1e1b4b;font-family:system-ui,-apple-system,sans-serif;}
.hp :focus-visible{outline:3px solid rgba(99,102,241,0.85);outline-offset:3px;}
@media(prefers-reduced-motion:reduce){*{transition:none!important;}}
.hp-skip{position:absolute;left:12px;top:12px;padding:10px 14px;border-radius:8px;border:1px solid #e0e0ff;background:#fff;color:#1e1b4b;text-decoration:none;font-weight:700;transform:translateY(-160%);transition:transform 120ms ease;z-index:9999;}
.hp-skip:focus{transform:translateY(0);}

.hp-nav{background:#1e1b4b;position:sticky;top:0;z-index:50;}
.hp-navInner{max-width:1200px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;}
.hp-brand{display:flex;align-items:center;gap:12px;}
.hp-logo{width:38px;height:38px;border-radius:8px;background:linear-gradient(135deg,#818cf8,#6366f1);display:grid;place-items:center;font-weight:900;font-size:12px;color:#fff;letter-spacing:0.5px;}
.hp-co{font-weight:800;font-size:15px;color:#fff;letter-spacing:-0.2px;}
.hp-tg{font-size:11px;color:rgba(255,255,255,0.5);margin-top:1px;}
.hp-signIn{padding:9px 20px;border-radius:8px;background:#6366f1;color:#fff;font-weight:700;font-size:13px;text-decoration:none;border:none;cursor:pointer;transition:background 120ms;}
.hp-signIn:hover{background:#4f46e5;}

.hp-hero{background:linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#3730a3 100%);padding:80px 24px 72px;text-align:center;}
.hp-heroInner{max-width:680px;margin:0 auto;display:grid;gap:20px;justify-items:center;}
.hp-badge{display:inline-block;padding:5px 14px;border-radius:999px;border:1px solid rgba(165,180,252,0.35);background:rgba(165,180,252,0.12);color:#a5b4fc;font-size:12px;font-weight:700;letter-spacing:0.5px;}
.hp-h1{font-size:52px;font-weight:900;line-height:1.1;letter-spacing:-1.5px;color:#fff;}
.hp-accent{color:#a5b4fc;}
@media(max-width:600px){.hp-h1{font-size:34px;}}
.hp-sub{font-size:16px;color:rgba(255,255,255,0.72);line-height:1.65;max-width:520px;}
.hp-ctas{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;}
.hp-ctaPrimary{padding:12px 28px;border-radius:8px;background:#6366f1;color:#fff;font-weight:700;font-size:14px;text-decoration:none;border:none;cursor:pointer;transition:background 120ms,transform 120ms;}
.hp-ctaPrimary:hover{background:#818cf8;transform:translateY(-1px);}
.hp-ctaGhost{padding:12px 28px;border-radius:8px;background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.85);font-weight:700;font-size:14px;text-decoration:none;border:1px solid rgba(255,255,255,0.18);cursor:pointer;transition:background 120ms;}
.hp-ctaGhost:hover{background:rgba(255,255,255,0.15);}

.hp-strip{background:#fff;border-bottom:1px solid #e0e0ff;display:flex;justify-content:center;flex-wrap:wrap;gap:0;}
.hp-stripItem{padding:20px 40px;text-align:center;border-right:1px solid #e0e0ff;}
.hp-stripItem:last-child{border-right:none;}
@media(max-width:600px){.hp-stripItem{padding:16px 24px;border-right:none;border-bottom:1px solid #e0e0ff;width:50%;}}
.hp-stripN{font-size:22px;font-weight:900;color:#6366f1;letter-spacing:-0.5px;}
.hp-stripL{font-size:12px;color:#64748b;margin-top:2px;font-weight:600;}

.hp-roles{padding:60px 24px;}
.hp-rolesInner{max-width:1100px;margin:0 auto;}
.hp-rolesTitle{font-size:28px;font-weight:900;color:#1e1b4b;letter-spacing:-0.5px;margin-bottom:10px;}
.hp-rolesSub{color:#64748b;font-size:14px;line-height:1.6;max-width:680px;margin-bottom:32px;}
.hp-roleGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
@media(max-width:860px){.hp-roleGrid{grid-template-columns:1fr;}}
.hp-roleCard{border:1px solid #e0e0ff;border-radius:12px;padding:24px;background:#fff;transition:box-shadow 160ms,transform 160ms;}
.hp-roleCard:hover{box-shadow:0 8px 24px rgba(99,102,241,0.10);transform:translateY(-2px);}
.hp-roleIcon{font-size:28px;margin-bottom:10px;}
.hp-roleTag{font-size:11px;font-family:monospace;color:#6366f1;background:#eef2ff;padding:3px 8px;border-radius:4px;display:inline-block;margin-bottom:8px;font-weight:700;}
.hp-roleName{font-size:17px;font-weight:800;color:#1e1b4b;margin-bottom:8px;}
.hp-roleText{font-size:13px;color:#64748b;line-height:1.6;}

.hp-footer{background:#1e1b4b;padding:20px 24px;}
.hp-footerInner{max-width:1200px;margin:0 auto;display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:space-between;}
.hp-footerBrand{font-weight:800;font-size:14px;color:#fff;}
.hp-footerMid{font-size:12px;color:rgba(255,255,255,0.45);}
.hp-footerCopy{font-size:12px;color:rgba(255,255,255,0.35);}
`;

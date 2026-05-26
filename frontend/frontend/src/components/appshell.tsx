import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

export default function AppShell({ title, subtitle, children }: Props) {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  const initials = (user?.firstname?.[0] || "U") + (user?.surname?.[0] || "");
  const roleLabel = user?.role?.name ? user.role.name.toUpperCase() : "USER";

  return (
    <div style={styles.page}>
      {/* Global a11y styles + focus ring + skip link behaviour */}
      <style>{a11yCss}</style>

      {/* Skip link (only visible when focused via keyboard) */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <TopBar
        companyName="LeaveBase"
        productTagline="Staff Leave Portal"
        roleLabel={roleLabel}
        userName={user ? `${user.firstname} ${user.surname}` : "User"}
        initials={initials.toUpperCase()}
        department={user?.department || ""}
        onLogout={() => {
          logout();
          nav("/login");
        }}
      />

      {/* Landmarked main region */}
      <main id="main-content" style={styles.main} tabIndex={-1} aria-label="Main content">
        <div style={styles.container}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.h1}>{title}</h1>
              {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
            </div>
          </div>

          <div style={styles.card}>{children}</div>

          <footer style={styles.footer} aria-label="Footer">
            <span>© {new Date().getFullYear()} LeaveBase</span>
            <span style={{ opacity: 0.7 }}>Internal use</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function TopBar({
  companyName,
  productTagline,
  roleLabel,
  userName,
  initials,
  department,
  onLogout,
}: {
  companyName: string;
  productTagline: string;
  roleLabel: string;
  userName: string;
  initials: string;
  department: string;
  onLogout: () => void;
}) {
  return (
    <header style={styles.topbar} aria-label="Top navigation">
      <div style={styles.topbarInner}>
        {/* LEFT: user info */}
        <div style={styles.right}>
          <div style={styles.user} aria-label="Signed in user">
            <div style={styles.avatar} aria-hidden="true">
              {initials}
            </div>
            <div style={{ display: "grid", gap: 2 }}>
              <div style={styles.userName}>{userName}</div>
              <div style={styles.userSub}>{department || "Signed in"}</div>
            </div>
          </div>

          <span style={styles.rolePill} aria-label={`Role: ${roleLabel}`}>
            {roleLabel}
          </span>

          <button onClick={onLogout} style={styles.logoutBtn} type="button" aria-label="Sign out">
            Sign out
          </button>
        </div>

        {/* RIGHT: brand */}
        <div style={styles.brand}>
          <div style={{ display: "grid", gap: 2, textAlign: "right" }}>
            <div style={styles.company}>{companyName}</div>
            <div style={styles.tagline}>{productTagline}</div>
          </div>
          <div style={styles.logo} aria-hidden="true">
            <span style={{ fontWeight: 900, letterSpacing: 0.5 }}>LB</span>
          </div>
        </div>
      </div>
    </header>
  );
}

const a11yCss = `
/* Strong, consistent keyboard focus ring */
:focus { outline: none; }
:focus-visible {
  outline: 3px solid rgba(99, 102, 241, 0.95);
  outline-offset: 3px;
  border-radius: 12px;
}

/* Ensure touch targets don’t get clipped */
button, a, input, select, textarea {
  scroll-margin-top: 90px;
}

/* Skip link: hidden until focused */
.skip-link{
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 9999;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #0f172a;
  font-weight: 900;
  text-decoration: none;

  transform: translateY(-200%);
  transition: transform 120ms ease;
}
.skip-link:focus-visible{
  transform: translateY(0);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce){
  *{ transition: none !important; scroll-behavior: auto !important; }
}
`;

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background:
      "#fafaf9",
    color: "#0f172a",
  },

  topbar: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    borderBottom: "1px solid #e0e0ff",
    background: "#ffffff",
    boxShadow: "0 1px 0 #e0e0ff",
  },

  topbarInner: {
    maxWidth: 1440,
    width: "100%",
    margin: "0 auto",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 260,
  },

  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
    color: "white",
    boxShadow: "0 6px 16px rgba(99, 102, 241, 0.25)",
  },

  company: { fontWeight: 900, fontSize: 14, letterSpacing: 0.2 },
  tagline: { fontSize: 12, color: "#64748b" },

  right: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },

  rolePill: {
    fontSize: 11,
    fontWeight: 700,
    padding: "5px 10px",
    borderRadius: 6,
    border: "1px solid #dde1e7",
    background: "#fafaf9",
    color: "#374151",
    letterSpacing: 0.3,
  },

  user: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "5px 10px 5px 6px",
    borderRadius: 8,
    border: "1px solid #dde1e7",
    background: "#f5f3ff",
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 999,
    display: "grid",
    placeItems: "center",
    fontWeight: 900,
    background: "#4338ca",
    color: "white",
  },

  userName: { fontSize: 13, fontWeight: 800, lineHeight: 1.1 },
  userSub: { fontSize: 12, color: "#64748b", lineHeight: 1.1 },

  logoutBtn: {
    padding: "7px 13px",
    borderRadius: 7,
    border: "1px solid #dde1e7",
    background: "#f8fafc",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
    color: "#374151",
  },

  main: { padding: "24px 20px" },

  container: {
    width: "100%",
    maxWidth: 1440,
    margin: "0 auto",
    display: "grid",
    gap: 12,
  },

  header: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },

  h1: { margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: -0.1, color: "#1a2332" },
  subtitle: { marginTop: 4, color: "#64748b", fontSize: 12 },

  card: {
    background: "transparent",
    width: "100%",
  },

  footer: {
    display: "flex",
    justifyContent: "center",
    gap: 16,
    fontSize: 12,
    color: "#9aa5b4",
    padding: "10px 2px",
    borderTop: "1px solid #e0e0ff",
    marginTop: 8,
  },
};

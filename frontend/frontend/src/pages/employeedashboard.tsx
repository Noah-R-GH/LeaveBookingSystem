import { useEffect, useMemo, useRef, useState } from "react";
import AppShell from "../components/appshell";
import { ApiError } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { fetchMyLeaveRequests, fetchRemainingLeave, requestLeave, cancelLeave } from "../utils/leaveapi";
import type { LeaveRequest } from "../types/leave";
import { daysBetweenInclusive, todayYYYYMMDD } from "../utils/date";

export default function Dashboard() {
  const { user } = useAuth();

  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>("");
  const [err, setErr] = useState<string>("");

  // accessibility
  const alertRef = useRef<HTMLDivElement | null>(null);

  // form
  const [startDate, setStartDate] = useState(todayYYYYMMDD());
  const [endDate, setEndDate] = useState(todayYYYYMMDD());
  const [leaveType, setLeaveType] = useState<"Annual Leave">("Annual Leave");

  const resetAlerts = () => {
    setMsg("");
    setErr("");
  };

  const showError = (e: unknown) => {
    if (e instanceof ApiError) setErr(`${e.status}: ${e.message}`);
    else setErr("Request failed");
  };

  const load = async () => {
  setLoading(true);
  try {
    const [r1, r2] = await Promise.all([fetchMyLeaveRequests(), fetchRemainingLeave()]);
    setRequests(r1.data);
    setRemaining(r2.data["days remaining"]);
  } catch (e) {
    showError(e);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    void load();
    
  }, []);

  // focus the alert region when msg/err appears
  useEffect(() => {
    if (!msg && !err) return;
    alertRef.current?.focus();
  }, [msg, err]);

  const daysRequested = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const n = daysBetweenInclusive(startDate, endDate);
    return Number.isFinite(n) ? n : 0;
  }, [startDate, endDate]);

  const onRequestLeave = async () => {
    resetAlerts();
    setBusy(true);
    try {
      await requestLeave({ startDate, endDate, leaveType });
      setMsg("Leave request submitted.");
      await load();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const onCancel = async (id: number) => {
    resetAlerts();
    setBusy(true);
    try {
      await cancelLeave(id);
      setMsg(`Cancelled request ${id}.`);
      await load();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <AppShell title="Employee Dashboard" subtitle="Your leave balance, request form, and request history.">
        <style>{css}</style>
        <a className="sr-only sr-only-focusable" href="#emp-main" data-cy="skip-main">
          Skip to main content
        </a>
        <main id="emp-main" style={{ padding: 8 }} aria-busy="true" data-cy="emp-main">
          Loading...
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell title="Employee Dashboard" subtitle="Your leave balance, request form, and request history.">
      <style>{css}</style>

      <a className="sr-only sr-only-focusable" href="#emp-main" data-cy="skip-main">
        Skip to main content
      </a>

      <main id="emp-main" aria-busy={busy ? "true" : "false"} data-cy="emp-main">
        {(msg || err) && (
          <div
            ref={alertRef}
            tabIndex={-1}
            className={`emp-alert ${err ? "err" : "ok"}`}
            role={err ? "alert" : "status"}
            aria-live={err ? "assertive" : "polite"}
            data-cy={err ? "emp-alert-error" : "emp-alert-success"}
          >
            <div className="emp-alertTitle">{err ? "Error" : "Success"}</div>
            <div className="emp-alertBody">{err || msg}</div>
          </div>
        )}

        <div className="emp-wrap">
          {/* Stats bar */}
          <div className="emp-statsBar">
            <div className="emp-statBlock" data-cy="emp-balance-card">
              <div className="emp-statN" data-cy="emp-balance">{remaining ?? "-"}</div>
              <div className="emp-statL">Days remaining</div>
            </div>
            <div className="emp-statBlock" data-cy="emp-profile">
              <div className="emp-statN" data-cy="emp-user-name" style={{fontSize:16,paddingTop:4}}>{user ? `${user.firstname} ${user.surname}` : "User"}</div>
              <div className="emp-statL" data-cy="emp-user-meta">{user ? `${user.role.name} · ${user.department}` : ""}</div>
            </div>
            <div className="emp-statBlock">
              <div className="emp-statN">{requests.filter(r=>r.status==="Pending").length}</div>
              <div className="emp-statL">Pending</div>
            </div>
            <div className="emp-statBlock" data-cy="emp-quick-actions">
              <button type="button" disabled={busy} onClick={()=>void load()} style={btnGhostStyle(busy)} aria-disabled={busy} data-cy="emp-refresh-top">↻ Refresh</button>
              <div style={{fontSize:11,color:"#94a3b8",marginTop:6}}>Reload data</div>
            </div>
          </div>

          {/* Two column: form left, requests right */}
          <div className="emp-twoCol">
          <div className="emp-left">
            {/* Request leave */}
            <section style={cardStyle} aria-label="Request leave form" data-cy="emp-request-form">
              <div style={cardHeaderStyle}>
                <h2 style={cardTitleStyle}>Request leave</h2>
                <div style={{ fontSize: 12, color: "#64748b" }} data-cy="emp-days-requested">
                  Days requested: <b>{daysRequested}</b>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                <label style={{ display: "grid", gap: 6 }}>
                  Leave type
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as any)}
                    style={inputStyle}
                    aria-label="Leave type"
                    data-cy="emp-leave-type"
                  >
                    <option>Annual Leave</option>
                  </select>
                </label>

                <div className="emp-dateGrid" data-cy="emp-date-grid">
                  <label style={{ display: "grid", gap: 6 }}>
                    Start date
                    <input
                      type="date"
                      value={startDate}
                      min={todayYYYYMMDD()}
                      onChange={(e) => setStartDate(e.target.value)}
                      style={inputStyle}
                      aria-label="Start date"
                      data-cy="emp-start-date"
                    />
                  </label>

                  <label style={{ display: "grid", gap: 6 }}>
                    End date
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || todayYYYYMMDD()}
                      onChange={(e) => setEndDate(e.target.value)}
                      style={inputStyle}
                      aria-label="End date"
                      data-cy="emp-end-date"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={onRequestLeave}
                  disabled={busy}
                  style={btnPrimaryStyle(busy)}
                  aria-disabled={busy}
                  data-cy="emp-submit-request"
                >
                  {busy ? "Submitting..." : "Submit request"}
                </button>

                <div style={{ fontSize: 12, color: "#64748b" }}>Your backend enforces overlaps, balance, and status rules.</div>
              </div>
            </section>

            {/* Your requests */}
            <section style={cardStyle} aria-label="Your leave requests" data-cy="emp-requests">
              <div style={cardHeaderStyle}>
                <h2 style={cardTitleStyle}>Your leave requests</h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void load()}
                  style={btnGhostStyle(busy)}
                  aria-disabled={busy}
                  data-cy="emp-refresh-requests"
                >
                  Refresh
                </button>
              </div>

              {requests.length === 0 ? (
                <div style={{ color: "#64748b", fontSize: 14 }} data-cy="emp-no-requests">
                  No requests yet.
                </div>
              ) : (
                <div style={{ display: "grid", gap: 10 }} data-cy="emp-requests-list">
                  {requests.map((r) => {
                    const statusKey = String(r.status || "").toLowerCase();
                    const canCancel = r.status === "Pending" || r.status === "Approved";

                    return (
                      <div key={r.id} className="emp-rowCard" data-cy="emp-request-row" data-request-id={r.id}>
                        <div style={{ display: "grid", gap: 6, minWidth: 0 }}>
                          <div style={{ fontWeight: 900 }} data-cy="emp-request-dates">
                            {r.start_date} → {r.end_date}
                          </div>

                          {/* Status is not colour-only: icon + text pill */}
                          <div className="emp-rowMeta">
                            <span className={`emp-pill ${statusKey}`} data-cy="emp-status-pill">
                              <span className="emp-pillIcon" aria-hidden="true" data-cy="emp-status-icon">
                                {statusKey === "approved"
                                  ? "✓"
                                  : statusKey === "cancelled" || statusKey === "canceled" || statusKey === "rejected"
                                    ? "✕"
                                    : "⏳"}
                              </span>

                              <span className="emp-pillText" data-cy="emp-status-text">
                                {r.status}
                              </span>
                            </span>

                            <span className="emp-reason muted" data-cy="emp-reason">
                              {r.reason ? r.reason : ""}
                            </span>
                          </div>
                        </div>

                        <div className="emp-rowActions">
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => void onCancel(r.id)}
                              disabled={busy}
                              style={btnDangerGhostStyle(busy)}
                              aria-disabled={busy}
                              data-cy="emp-cancel-request"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

/* ===== styles ===== */

const css = `
/* Screen reader helpers */
.sr-only{
  position:absolute;
  width:1px;
  height:1px;
  padding:0;
  margin:-1px;
  overflow:hidden;
  clip:rect(0,0,0,0);
  white-space:nowrap;
  border:0;
}
.sr-only-focusable:focus{
  position:static;
  width:auto;
  height:auto;
  margin:0;
  clip:auto;
  white-space:normal;
  padding: 10px 12px;
  border-radius: 12px;
  border: 2px solid rgba(99,102,241,0.75);
  background: #fff;
  display:inline-block;
}

/* Strong keyboard focus (visible without relying on colour differences) */
button:focus-visible,
input:focus-visible,
select:focus-visible{
  outline: 3px solid rgba(99,102,241,0.75);
  outline-offset: 2px;
}

/* Alerts */
.emp-alert{
  margin-bottom: 16px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #dde1e7;
}
.emp-alert.ok{ background: #f5f3ff; }
.emp-alert.err{ background: #fef2f2; }
.emp-alertTitle{ font-weight: 900; margin-bottom: 4px; color: #0f172a; }
.emp-alertBody{ font-weight: 700; color: #0f172a; }

.emp-wrap{
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  width: 100%;
}
.emp-statsBar{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 4px;
}
@media(max-width: 700px){
  .emp-statsBar{ grid-template-columns: repeat(2, 1fr); }
}
.emp-statBlock{
  background: #ffffff;
  border: 1px solid #e0e0ff;
  border-radius: 10px;
  padding: 14px 16px;
}
.emp-statN{
  font-size: 28px;
  font-weight: 900;
  color: #6366f1;
  letter-spacing: -0.5px;
  line-height: 1;
}
.emp-statL{ font-size: 12px; color: #64748b; margin-top: 4px; font-weight: 600; }
.emp-twoCol{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
@media(max-width: 760px){
  .emp-twoCol{ grid-template-columns: 1fr; }
}

.emp-left,
.emp-right{
  display: grid;
  gap: 16px;
  min-width: 0;
}

@media (max-width: 980px){
  .emp-wrap{
    grid-template-columns: 1fr;
  }
}

/* Date inputs: 2 cols on desktop, 1 col on phone */
.emp-dateGrid{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 520px){
  .emp-dateGrid{
    grid-template-columns: 1fr;
  }
}

/* Request rows: allow wrapping on small screens */
.emp-rowCard{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #ede9fe;
  border-radius: 8px;
  padding: 11px 14px;
  background: #ffffff;
  flex-wrap: wrap;
  transition: box-shadow 120ms;
}
.emp-rowCard:hover{
  box-shadow: 0 2px 8px rgba(15,23,42,0.06);
}

.emp-rowMeta{
  display:flex;
  gap: 10px;
  align-items:center;
  flex-wrap: wrap;
}

.emp-rowActions{
  display: flex;
  gap: 8px;
  align-items: center;
}

/* Status pill: NOT colour-only (icon + text + border) */
.emp-pill{
  display:inline-flex;
  align-items:center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-weight: 900;
  font-size: 12px;
  white-space: nowrap;
}
.emp-pillIcon{
  width: 1.2em;
  text-align:center;
  font-weight: 950;
}

/* Optional colour — meaning still works without it */
.emp-pill.pending{ border-color: rgba(234,179,8,0.45); }
.emp-pill.approved{ border-color: rgba(99,102,241,0.35); }
.emp-pill.rejected{ border-color: rgba(185,28,28,0.30); }

.muted{ color: #64748b; }
.emp-reason{ font-size: 13px; }
`;

const cardStyle: React.CSSProperties = {
  border: "1px solid #ede9fe",
  borderRadius: 8,
  background: "#ffffff",
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
  padding: 18,
  minWidth: 0,
  height: "100%",
  boxSizing: "border-box" as const,
};

const cardHeaderStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  flexWrap: "wrap",
  marginBottom: 14,
  paddingBottom: 12,
  borderBottom: "1px solid #ede9fe",
};

const cardTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: 0,
  color: "#1a2332",
  textTransform: "uppercase" as const,
};

const inputStyle: React.CSSProperties = {
  padding: 10,
  border: "1px solid #c7d2fe",
  borderRadius: 6,
  outline: "none",
  background: "#f8fafc",
};

const statCardStyle: React.CSSProperties = {
  border: "1px solid #dde1e7",
  borderRadius: 6,
  padding: 14,
  background: "linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%)",
};

function btnPrimaryStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: 10,
    border: "1px solid #4f46e5",
    borderRadius: 7,
    background: disabled ? "#e5e7eb" : "#6366f1",
    color: disabled ? "#6b7280" : "white",
    cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: 900,
    boxShadow: disabled ? "none" : "0 10px 22px rgba(99, 102, 241, 0.22)",
  };
}

function btnGhostStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: "7px 12px",
    borderRadius: 7,
    border: "1px solid #c7d2fe",
    background: "#f5f3ff",
    cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: 700,
    fontSize: 13,
    opacity: disabled ? 0.7 : 1,
    color: "#374151",
  };
}

function btnDangerGhostStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: "7px 12px",
    borderRadius: 7,
    border: "1px solid #fecaca",
    background: "#fff5f5",
    color: "#b91c1c",
    cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: 700,
    fontSize: 13,
    opacity: disabled ? 0.7 : 1,
  };
}


import { useEffect, useState } from "react";

/* DEFAULT APP SCENARIO */
const DEFAULT_SCENARIO = {
  appName: "Weather Buddy",
  description:
    "A simple weather app that shows today's forecast and rain alerts near you.",
  permissions: [
    {
      id: "location",
      label: "Location",
      ask: "Weather Buddy wants to know where you are.",
      expected: "allow",
      reason: "Needed to show the forecast for your area.",
    },
    {
      id: "camera",
      label: "Camera",
      ask: "Weather Buddy wants to use your camera.",
      expected: "deny",
      reason: "A weather app does not need to take photos.",
    },
    {
      id: "microphone",
      label: "Microphone",
      ask: "Weather Buddy wants to record audio.",
      expected: "deny",
      reason: "Nothing in a forecast needs your voice.",
    },
    {
      id: "notifications",
      label: "Notifications",
      ask: "Weather Buddy wants to send you notifications.",
      expected: "deny",
      reason: "Your contacts are private and not related to weather.",
    },
  ],
};

const STORAGE_KEY = "pw_reviews";

function loadReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function storeReviews(reviews) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    console.log("Unable to save reviews.");
  }
}

export default function PermissionWorkbench({
  scenario = DEFAULT_SCENARIO,
}) {
  const { appName, description, permissions } = scenario;

  /* HEADER STATES */
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("light");

  /* WORKBENCH STATES */
  const [choices, setChoices] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reviews, setReviews] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    // Load user
    const savedUser = localStorage.getItem("dppe_user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("dppe_user");
        setUser(null);
      }
    }

    // Load theme
    const savedTheme =
      localStorage.getItem("dppe_theme") || "light";

    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    // Load reviews
    setReviews(loadReviews());
  }, []);

  /* THEME TOGGLE */
  function handleThemeToggle() {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
    localStorage.setItem("dppe_theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  }

  /* PROGRESS */
  const total = permissions.length;

  const decided = permissions.filter(
    (p) => choices[p.id]
  ).length;

  const missing = permissions.filter(
    (p) => !choices[p.id]
  );

  const isComplete = decided === total;

  const percent = total
    ? Math.round((decided / total) * 100)
    : 0;

  /* CHOOSE ALLOW OR DENY */
  function choose(id, value) {
    setChoices((prev) => ({
      ...prev,
      [id]: value,
    }));

    setResult(null);
    setError("");
    setNotice("");
  }

  /* VALIDATION */
  function validate() {
    if (isComplete) {
      setError("");
      return true;
    }

    setError(
      "Please choose Allow or Deny for: " +
        missing.map((p) => p.label).join(", ") +
        "."
    );

    setNotice("");
    return false;
  }

  /* EVALUATE CHOICES */
  function evaluate() {
    const rows = permissions.map((p) => ({
      id: p.id,
      label: p.label,
      choice: choices[p.id],
      expected: p.expected,
      correct: choices[p.id] === p.expected,
      reason: p.reason,
    }));

    return {
      rows,
      score: rows.filter((r) => r.correct).length,
      total,
    };
  }

  /* CHECK CHOICES */
  function handleCheck() {
    setNotice("");

    if (!validate()) {
      setResult(null);
      return;
    }

    setResult(evaluate());
  }

  /* SAVE REVIEW */
  function handleSave() {
    if (!validate()) return;

    const outcome = evaluate();

    const review = {
      id: Date.now(),
      appName,
      savedAt: new Date().toLocaleString("en-MY", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      score: outcome.score,
      total: outcome.total,
      choices: outcome.rows.map((r) => ({
        label: r.label,
        choice: r.choice,
        correct: r.correct,
      })),
    };

    const next = [review, ...reviews];

    setReviews(next);
    storeReviews(next);
    setResult(outcome);
    setNotice("Review saved. You can find it under My Reviews.");
  }

  /* RESET */
  function handleReset() {
    setChoices({});
    setResult(null);
    setError("");
    setNotice("");
  }

  /* DELETE REVIEW */
  function confirmDelete() {
    const next = reviews.filter(
      (r) => r.id !== pendingDelete.id
    );

    setReviews(next);
    storeReviews(next);
    setPendingDelete(null);
    setNotice("Review deleted.");
  }

  return (
    <>
      {/* ALL PAGE STYLES */}
      
      <style>{`
            /* =================================
              BASE / DARK MODE
            ================================= */

            .pw-page {
                min-height: 100vh;
                background: #0a1020;
                color: #e6ecf7;
                font-family: Inter, "Segoe UI", Arial, sans-serif;
                font-size: 14px;
                background-image: radial-gradient(
                    600px 300px at 80% 0%,
                    rgba(80,110,255,.18),
                    transparent 70%
                );
            }

            .pw-header {
                text-align: center;
                padding: 48px 16px 24px;
                max-width: 640px;
                margin: 0 auto;
            }

            .pw-eyebrow {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: .06em;
                text-transform: uppercase;
                color: #8ab4ff;
                margin-bottom: 14px;
            }

            .pw-dot {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: #8ab4ff;
                box-shadow: 0 0 8px #8ab4ff;
            }

            .pw-header h1,
            .pw-intro h2,
            .pw-section-title {
                color: #fff;
            }

            .pw-header h1 {
                margin: 0 0 10px;
                font-size: 32px;
                line-height: 1.2;
            }

            .pw-header p,
            .pw-intro p {
                color: #8d9bb5;
                line-height: 1.6;
            }

            .pw-header p {
                margin: 0;
            }

            .pw-main {
                max-width: 440px;
                margin: 0 auto;
                padding: 16px 16px 48px;
            }

            @media (min-width: 640px) {
                .pw-main {
                    max-width: 580px;
                }
            }

            .pw-intro h2 {
                margin: 0 0 4px;
                font-size: 20px;
            }

            .pw-intro p {
                margin: 0 0 16px;
                line-height: 1.5;
            }

            .pw-card {
                background: #111a2e;
                border: 1px solid #223050;
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 14px;
                color: #e6ecf7;
            }

            .pw-card h3 {
                margin: 0;
                font-size: 16px;
                color: #fff;
            }

            .pw-section-title {
                margin: 32px 0 12px;
                font-size: 20px;
            }

            .pw-progress-row,
            .pw-perm-head {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
            }

            .pw-bar {
                height: 8px;
                background: #1b2745;
                border-radius: 99px;
                overflow: hidden;
                margin: 12px 0;
            }

            .pw-bar-fill {
                height: 100%;
                background: #8ab4ff;
                border-radius: 99px;
                transition: width .3s ease;
            }

            .pw-bar-done {
                background: #4ade80;
            }

            .pw-hint,
            .pw-empty {
                color: #8d9bb5;
            }

            .pw-hint {
                margin: 0;
            }

            .pw-ask {
                margin: 8px 0 14px;
                color: #a9b6cf;
                line-height: 1.5;
            }

            .pw-chip {
                font-size: 12px;
                font-weight: 700;
                padding: 3px 10px;
                border-radius: 99px;
                white-space: nowrap;
                border: 1px solid transparent;
            }

            .pw-chip-ok {
                background: rgba(74,222,128,.12);
                color: #4ade80;
                border-color: rgba(74,222,128,.4);
            }

            .pw-chip-deny {
                background: rgba(248,113,113,.12);
                color: #f87171;
                border-color: rgba(248,113,113,.4);
            }

            .pw-chip-warn {
                background: rgba(251,191,36,.12);
                color: #fbbf24;
                border-color: rgba(251,191,36,.4);
            }

            .pw-choice-group {
                display: flex;
                gap: 10px;
            }

            .pw-btn {
                font: inherit;
                font-weight: 700;
                border: 1px solid transparent;
                border-radius: 8px;
                padding: 10px 16px;
                cursor: pointer;
                transition: background .15s, color .15s, border-color .15s;
            }

            .pw-btn:focus-visible {
                outline: 3px solid #8ab4ff;
                outline-offset: 2px;
            }

            .pw-choice-group .pw-btn {
                flex: 1;
                background: transparent;
            }

            .pw-allow {
                color: #4ade80;
                border-color: rgba(74,222,128,.5);
            }

            .pw-allow:hover {
                background: rgba(74,222,128,.1);
            }

            .pw-allow.is-on {
                background: #4ade80 !important;
                color: #0a1020 !important;
                border-color: #4ade80;
            }

            .pw-deny {
                color: #f87171;
                border-color: rgba(248,113,113,.5);
            }

            .pw-deny:hover {
                background: rgba(248,113,113,.1);
            }

            .pw-deny.is-on {
                background: #f87171 !important;
                color: #0a1020 !important;
                border-color: #f87171;
            }

            .pw-primary {
                background: #8ab4ff;
                color: #0a1020;
            }

            .pw-primary:hover {
                background: #a5c5ff;
            }

            .pw-ghost {
                background: #fff;
                color: #0a1020;
            }

            .pw-ghost:hover {
                background: #e6ecf7;
            }

            .pw-danger {
                background: transparent;
                color: #f87171;
                border-color: rgba(248,113,113,.5);
                padding: 6px 12px;
            }

            .pw-danger:hover {
                background: rgba(248,113,113,.1);
            }

            .pw-danger-solid {
                background: #f87171;
                color: #0a1020;
            }

            .pw-feedback,
            .pw-alert {
                padding: 10px 12px;
                border-radius: 8px;
                line-height: 1.5;
            }

            .pw-feedback {
                margin: 14px 0 0;
            }

            .pw-good,
            .pw-alert-ok {
                background: rgba(74,222,128,.1);
                color: #86efac;
                border: 1px solid rgba(74,222,128,.3);
            }

            .pw-bad,
            .pw-alert-error {
                background: rgba(248,113,113,.1);
                color: #fca5a5;
                border: 1px solid rgba(248,113,113,.3);
            }

            .pw-alert {
                margin-bottom: 14px;
                font-weight: 700;
            }

            .pw-score h3 {
                margin-bottom: 6px;
            }

            .pw-score p {
                margin: 0;
                color: #8d9bb5;
            }

            .pw-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            }

            .pw-empty {
                text-align: center;
            }

            .pw-review-list {
                list-style: none;
                margin: 12px 0;
                padding: 0;
            }

            .pw-review-list li {
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
                border-bottom: 1px solid #1b2745;
            }

            .pw-text-ok {
                color: #4ade80;
                font-weight: 700;
            }

            .pw-text-deny {
                color: #f87171;
                font-weight: 700;
            }

            .pw-review-foot {
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #8d9bb5;
            }

            .pw-overlay {
                position: fixed;
                inset: 0;
                background: rgba(4,8,18,.75);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                z-index: 100;
            }

            .pw-modal {
                background: #111a2e;
                border: 1px solid #223050;
                border-radius: 12px;
                padding: 20px;
                max-width: 380px;
                width: 100%;
            }

            .pw-modal h3 {
                margin: 0 0 8px;
                font-size: 18px;
                color: #fff;
            }

            .pw-modal p {
                margin: 0 0 16px;
                color: #a9b6cf;
                line-height: 1.5;
            }

            .pw-modal-actions {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
            }

            .pw-footer {
                border-top: 1px solid #1b2745;
                text-align: center;
                padding: 16px;
                font-size: 12px;
                color: #8d9bb5;
            }


            /* =================================
              LIGHT MODE
            ================================= */

            html[data-theme="light"] .pw-page {
                background: #f4f7fc;
                color: #1e293b;
                background-image: radial-gradient(
                    600px 300px at 80% 0%,
                    rgba(80,110,255,.08),
                    transparent 70%
                );
            }

            html[data-theme="light"] .pw-header h1,
            html[data-theme="light"] .pw-intro h2,
            html[data-theme="light"] .pw-section-title,
            html[data-theme="light"] .pw-card h3 {
                color: #172554;
            }

            html[data-theme="light"] .pw-header p,
            html[data-theme="light"] .pw-intro p,
            html[data-theme="light"] .pw-hint,
            html[data-theme="light"] .pw-ask,
            html[data-theme="light"] .pw-score p,
            html[data-theme="light"] .pw-empty,
            html[data-theme="light"] .pw-review-foot {
                color: #64748b;
            }

            html[data-theme="light"] .pw-eyebrow {
                color: #2563eb;
            }

            html[data-theme="light"] .pw-dot {
                background: #2563eb;
                box-shadow: 0 0 8px rgba(37,99,235,.5);
            }

            html[data-theme="light"] .pw-card {
                background: #ffffff;
                border-color: #dce3ee;
                color: #334155;
                box-shadow: 0 2px 8px rgba(15,23,42,.05);
            }

            html[data-theme="light"] .pw-bar {
                background: #e2e8f0;
            }

            html[data-theme="light"] .pw-review-list li {
                color: #334155;
                border-bottom-color: #e2e8f0;
            }

            html[data-theme="light"] .pw-modal {
                background: #ffffff;
                border-color: #dce3ee;
                color: #334155;
                box-shadow: 0 12px 35px rgba(15,23,42,.15);
            }

            html[data-theme="light"] .pw-modal h3 {
                color: #172554;
            }

            html[data-theme="light"] .pw-modal p {
                color: #64748b;
            }

            html[data-theme="light"] .pw-overlay {
                background: rgba(15,23,42,.45);
            }

            html[data-theme="light"] .pw-footer {
                border-top-color: #dce3ee;
                color: #64748b;
            }

            html[data-theme="light"] .pw-ghost {
                background: #e2e8f0;
                color: #1e293b;
            }

            html[data-theme="light"] .pw-ghost:hover {
                background: #cbd5e1;
            }

            html[data-theme="light"] .pw-primary {
                background: #2563eb;
                color: #ffffff;
            }

            html[data-theme="light"] .pw-primary:hover {
                background: #1d4ed8;
            }

            html[data-theme="light"] .pw-allow.is-on {
                background: #16a34a !important;
                color: #ffffff !important;
                border-color: #16a34a;
            }

            html[data-theme="light"] .pw-deny.is-on {
                background: #dc2626 !important;
                color: #ffffff !important;
                border-color: #dc2626;
            }

            /* Dashboard button in navbar */
            .dppe-navbar .dppe-button {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
              padding: 12px 22px;
              background: #2563eb;
              color: #ffffff !important;
              border: 1px solid #2563eb;
              border-radius: 10px;
              font-weight: 600;
              text-decoration: none;
              white-space: nowrap;
              transition: all 0.2s ease;
            }

            .dppe-navbar .dppe-button:hover {
              background: #1d4ed8;
              color: #ffffff !important;
              border-color: #1d4ed8;
            }
      `}</style>


      {/* NAVIGATION */}
      <header className="dppe-navbar sticky top-0 z-50">
        <div className="dppe-nav-inner">

          <a href="/" className="dppe-brand">
            <span className="dppe-brand-icon">◈</span>
            <span>
              DPPE
              <small>Digital Privacy Explorer</small>
            </span>
          </a>

          <nav className="dppe-nav-links">
            <a href="/">Home</a>
            <a href="/apps">Scenario Directory</a>
            <a href="/permission-workbench">Permission Workbench</a>
            <a href="/my-reviews">My Reviews</a>
            <a href="/about">About & Help</a>
          </nav>

          <div className="dppe-nav-actions">

            <button
              type="button"
              className="dppe-theme-toggle"
              onClick={handleThemeToggle}
              aria-label="Toggle light and dark mode"
              title="Toggle theme"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>

            {user ? (
              <a href="/dashboard" className="dppe-button">
                Dashboard <span>→</span>
              </a>
            ) : (
              <>
                <a href="/login" className="dppe-login">
                  Log in
                </a>

                <a href="/register" className="dppe-button">
                  Get Started <span>→</span>
                </a>
              </>
            )}

          </div>
        </div>
      </header>

      {/* PERMISSION WORKBENCH */}
      <div className="pw-page">

        <header className="pw-header">
          <span className="pw-eyebrow">
            <i className="pw-dot" /> Permission Workbench
          </span>

          <h1>Decide what each app can access</h1>

          <p>
            Choose Allow or Deny for every permission, then check your choices.
          </p>
        </header>

        <main className="pw-main">

          {/* APP INFORMATION */}
          <section className="pw-intro">
            <h2>{appName}</h2>
            <p>{description}</p>
          </section>

          {/* PROGRESS */}
          <section className="pw-card" aria-live="polite">
            <div className="pw-progress-row">
              <strong>{decided} of {total} decisions made</strong>

              <span className={
                "pw-chip " + (isComplete ? "pw-chip-ok" : "pw-chip-warn")
              }>
                {isComplete ? "Complete" : "Incomplete"}
              </span>
            </div>

            <div
              className="pw-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={decided}
              aria-label="Decisions completed"
            >
              <div
                className={"pw-bar-fill " + (isComplete ? "pw-bar-done" : "")}
                style={{ width: percent + "%" }}
              />
            </div>

            <p className="pw-hint">
              {isComplete
                ? "All set. Check your choices or save your review."
                : `${total - decided} more to go. Every permission needs an answer.`}
            </p>
          </section>

          {/* PERMISSION CHOICES */}
          {permissions.map((p) => {
            const value = choices[p.id];

            const row =
              result && result.rows.find((r) => r.id === p.id);

            return (
              <section className="pw-card" key={p.id}>

                <div className="pw-perm-head">
                  <h3>{p.label}</h3>

                  {value && (
                    <span className={
                      "pw-chip " +
                      (value === "allow" ? "pw-chip-ok" : "pw-chip-deny")
                    }>
                      {value === "allow" ? "Allowed" : "Denied"}
                    </span>
                  )}
                </div>

                <p className="pw-ask">{p.ask}</p>

                <div
                  className="pw-choice-group"
                  role="group"
                  aria-label={p.label + " permission"}
                >
                  <button
                    type="button"
                    className={
                      "pw-btn pw-allow " +
                      (value === "allow" ? "is-on" : "")
                    }
                    aria-pressed={value === "allow"}
                    onClick={() => choose(p.id, "allow")}
                  >
                    Allow
                  </button>

                  <button
                    type="button"
                    className={
                      "pw-btn pw-deny " +
                      (value === "deny" ? "is-on" : "")
                    }
                    aria-pressed={value === "deny"}
                    onClick={() => choose(p.id, "deny")}
                  >
                    Deny
                  </button>
                </div>

                {row && (
                  <p className={
                    "pw-feedback " +
                    (row.correct ? "pw-good" : "pw-bad")
                  }>
                    <strong>
                      {row.correct ? "Good choice. " : "Think again. "}
                    </strong>
                    {row.reason}
                  </p>
                )}

              </section>
            );
          })}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="pw-alert pw-alert-error" role="alert">
              {error}
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {notice && (
            <div className="pw-alert pw-alert-ok" role="status">
              {notice}
            </div>
          )}

          {/* SCORE */}
          {result && (
            <section className="pw-card pw-score">
              <h3>
                Your score: {result.score} / {result.total}
              </h3>

              <p>
                {result.score === result.total
                  ? "Perfect. You only allowed what the app really needs."
                  : "Read the feedback under each permission and try again."}
              </p>
            </section>
          )}

          {/* MAIN BUTTONS */}
          <div className="pw-actions">
            <button
              type="button"
              className="pw-btn pw-primary"
              onClick={handleCheck}
            >
              Check Choices
            </button>

            <button
              type="button"
              className="pw-btn pw-primary"
              onClick={handleSave}
            >
              Save Review
            </button>

            <button
              type="button"
              className="pw-btn pw-ghost"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>

          {/* MY REVIEWS */}
          <h2 className="pw-section-title">My Reviews</h2>

          {reviews.length === 0 ? (
            <div className="pw-card pw-empty">
              No saved reviews yet. Complete all four choices, then press Save Review.
            </div>
          ) : (
            reviews.map((r) => (
              <section className="pw-card" key={r.id}>

                <div className="pw-perm-head">
                  <h3>{r.appName}</h3>

                  <span className={
                    "pw-chip " +
                    (r.score === r.total ? "pw-chip-ok" : "pw-chip-warn")
                  }>
                    {r.score} / {r.total}
                  </span>
                </div>

                <ul className="pw-review-list">
                  {r.choices.map((c) => (
                    <li key={c.label}>
                      <span>{c.label}</span>

                      <span className={
                        c.choice === "allow"
                          ? "pw-text-ok"
                          : "pw-text-deny"
                      }>
                        {c.choice === "allow" ? "Allow" : "Deny"}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pw-review-foot">
                  <small>Saved: {r.savedAt}</small>

                  <button
                    type="button"
                    className="pw-btn pw-danger"
                    onClick={() => setPendingDelete(r)}
                  >
                    Delete
                  </button>
                </div>

              </section>
            ))
          )}

        </main>

        {/* DELETE CONFIRMATION */}
        {pendingDelete && (
          <div
            className="pw-overlay"
            onClick={() => setPendingDelete(null)}
          >
            <div
              className="pw-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pw-delete-title"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="pw-delete-title">
                Delete this review?
              </h3>

              <p>
                Your review of{" "}
                <strong>{pendingDelete.appName}</strong> saved on{" "}
                {pendingDelete.savedAt} will be removed. This cannot be undone.
              </p>

              <div className="pw-modal-actions">
                <button
                  type="button"
                  className="pw-btn pw-ghost"
                  autoFocus
                  onClick={() => setPendingDelete(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="pw-btn pw-danger-solid"
                  onClick={confirmDelete}
                >
                  Delete review
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
      <footer className="dppe-footer">
          <div className="dppe-footer-inner">

              {/* BRAND & DESCRIPTION */}
              <div className="dppe-footer-brand">
                  <a href="/" className="dppe-brand">
                      <span className="dppe-brand-icon">◈</span>
                      <span>
                          DPPE
                          <small>Digital Privacy Explorer</small>
                      </span>
                  </a>

                  <p>
                      A transparency platform that explains the permission
                      requests behind everyday mobile apps — what each
                      one allows, and how risky it really is.
                  </p>
              </div>

              {/* EXPLORE */}
              <div className="dppe-footer-links">
                  <strong>EXPLORE</strong>
                  <a href="/">Home</a>
                  <a href="/apps">Scenario directory</a>
                  <a href="/my-reviews">My reviews</a>
              </div>

              {/* LEARN */}
              <div className="dppe-footer-links">
                  <strong>LEARN</strong>
                  <a href="/about">About the project</a>
                  <a href="/about#permission-guide">Permission guide</a>
                  <a href="/about#faq">FAQs</a>
              </div>

              {/* RISK LEVELS */}
              <div className="dppe-footer-risk-levels">
                  <strong>RISK LEVELS</strong>

                  <div className="dppe-risk-item">
                      <span className="dot dot-low"></span>
                      Low — minimal exposure
                  </div>

                  <div className="dppe-risk-item">
                      <span className="dot dot-moderate"></span>
                      Moderate — worth reviewing
                  </div>

                  <div className="dppe-risk-item">
                      <span className="dot dot-elevated"></span>
                      Elevated — limited access
                  </div>

                  <div className="dppe-risk-item">
                      <span className="dot dot-high"></span>
                      High — broad personal access
                  </div>
              </div>

          </div>

          {/* FOOTER BOTTOM */}
          <div className="dppe-footer-bottom">
              <span>
                  © {new Date().getFullYear()} DPPE · Digital Privacy Explorer.
              </span>
          </div>
      </footer>

      </div>
    </>
  );
}

import { useEffect, useState } from "react";
import { scenarios } from '../data/scenarios';
import '../workbenchPermission.css';

/* DEFAULT APP SCENARIO */
const STORAGE_KEY = 'pw_current_review';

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

export default function PermissionWorkbench({ id }) {
  const selectedApp = scenarios.find(
  (app) => String(app.id) === String(id)
);

console.log("Selected App:", selectedApp);

    const scenario = selectedApp
      ? {
          appName: selectedApp.name,
          description: selectedApp.description,
          permissions: selectedApp.requested.map((request) => ({
            id: request.permission.toLowerCase(),
            label: request.permission,
            ask: request.purpose,
            expected: request.recommended ? "allow" : "deny",
            reason: request.rationale,
          })),
        }
      : null;

    const appName = scenario?.appName || "";
    const description = scenario?.description || "";
    const permissions = scenario?.permissions || [];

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

    try {
      // Keep all reviews for Dashboard History
      const history = JSON.parse(
        localStorage.getItem("pw_reviews") || "[]"
      );

      const updatedHistory = [review, ...history];

      localStorage.setItem(
        "pw_reviews",
        JSON.stringify(updatedHistory)
      );

      // Keep only the latest review for My Reviews
      localStorage.setItem(
        "pw_current_review",
        JSON.stringify([review])
      );

      const savedUser = JSON.parse(localStorage.getItem("dppe_user") || "null");

      if (savedUser) {
          const userKey = savedUser.email;
          localStorage.setItem(`reviewed_${userKey}_${selectedApp.id}`, "yes");
      }

      setReviews([review]);

      // Redirect to My Reviews after saving
      window.location.href = "/my-reviews";
    } catch (error) {
      setError("Unable to save your review. Please try again.");
    }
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
        </main>
       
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

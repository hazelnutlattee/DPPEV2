import { useEffect, useState } from "react";
import { scenarios } from "../data/scenarios";
import "../workbenchPermission.css";

/* STORAGE KEYS */
const STORAGE_KEY = "pw_current_review";
const ACTIVITY_KEY = "dppe_activities";
const PERMISSIONS_KEY = "dppe_permission_decisions";
const DRAFT_KEY = "pw_drafts";

/* LOAD REVIEWS */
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

/* LOAD AND STORE DRAFTS */
function loadDrafts() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function storeDrafts(drafts) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
  } catch {
    console.log("Unable to save drafts.");
  }
}

/* RECORD RECENT ACTIVITY */
function recordActivity(activity) {
  try {
    const activities = JSON.parse(
      localStorage.getItem(ACTIVITY_KEY) || "[]"
    );

    if (!Array.isArray(activities)) {
      throw new Error("Invalid activity data");
    }

    activities.push({
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      ...activity,
    });

    localStorage.setItem(
      ACTIVITY_KEY,
      JSON.stringify(activities)
    );
  } catch (error) {
    console.error("Unable to record activity:", error);
  }
}

/* SAVE LATEST PERMISSION DECISION */
function savePermissionDecision(decision) {
  try {
    const allDecisions = JSON.parse(
      localStorage.getItem(PERMISSIONS_KEY) || "[]"
    );

    if (!Array.isArray(allDecisions)) {
      throw new Error("Invalid permission data");
    }

    const existingIndex = allDecisions.findIndex(
      (item) =>
        item.userEmail?.toLowerCase() === decision.userEmail &&
        String(item.appId) === String(decision.appId) &&
        item.permissionId === decision.permissionId
    );

    if (existingIndex !== -1) {
      allDecisions[existingIndex] = {
        ...allDecisions[existingIndex],
        ...decision,
        updatedAt: new Date().toISOString(),
      };
    } else {
      allDecisions.push({
        ...decision,
        updatedAt: new Date().toISOString(),
      });
    }

    localStorage.setItem(
      PERMISSIONS_KEY,
      JSON.stringify(allDecisions)
    );
  } catch (error) {
    console.error("Unable to save permission decision:", error);
  }
}

export default function PermissionWorkbench({ id }) {
  const selectedApp = scenarios.find(
    (app) => String(app.id) === String(id)
  );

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

  /* LOAD USER, THEME, REVIEWS AND APP DRAFT */
  useEffect(() => {
    const savedUser = localStorage.getItem("dppe_user");
    let currentUser = null;

    if (savedUser) {
      try {
        currentUser = JSON.parse(savedUser);
        setUser(currentUser);
      } catch {
        localStorage.removeItem("dppe_user");
        setUser(null);
      }
    } else {
      setUser(null);
    }

    const savedTheme =
      localStorage.getItem("dppe_theme") || "light";

    setTheme(savedTheme);
    document.documentElement.setAttribute(
      "data-theme",
      savedTheme
    );

    setReviews(loadReviews());

    // Clear previous app choices before loading another app
    setChoices({});
    setResult(null);
    setError("");
    setNotice("");

    // Load draft for the current user and selected app
    if (currentUser?.email && selectedApp) {
      const drafts = loadDrafts();
      const userEmail = currentUser.email.toLowerCase();

      const savedDraft = drafts.find(
        (draft) =>
          draft.userEmail === userEmail &&
          String(draft.appId) === String(selectedApp.id)
      );

      if (savedDraft) {
        setChoices(savedDraft.choices || {});
        setNotice("Draft loaded. Continue where you left off.");
      }
    }
  }, [selectedApp?.id]);

  /* THEME TOGGLE */
  function handleThemeToggle() {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
    localStorage.setItem("dppe_theme", newTheme);
    document.documentElement.setAttribute(
      "data-theme",
      newTheme
    );
  }

  /* PROGRESS */
  const total = permissions.length;

  const decided = permissions.filter(
    (p) => choices[p.id]
  ).length;

  const missing = permissions.filter(
    (p) => !choices[p.id]
  );

  const isComplete = total > 0 && decided === total;

  const percent = total
    ? Math.round((decided / total) * 100)
    : 0;

  /* CHOOSE ALLOW OR DENY */
  function choose(id, value) {
    const previousValue = choices[id];

    setChoices((prev) => ({
      ...prev,
      [id]: value,
    }));

    if (
      user?.email &&
      selectedApp &&
      previousValue !== value
    ) {
      const userEmail = user.email.toLowerCase();

      const permission = permissions.find(
        (item) => item.id === id
      );

      savePermissionDecision({
        userEmail,
        appId: selectedApp.id,
        appName,
        permissionId: id,
        permission: permission?.label || id,
        choice: value,
      });

      recordActivity({
        userEmail,
        type: "permission",
        action: "Changed Permission",
        appId: selectedApp.id,
        appName,
        permission: permission?.label || id,
        choice: value,
      });
    }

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

  /* SAVE DRAFT */
  function handleSaveDraft() {
    let savedUser = null;

    try {
      savedUser = JSON.parse(
        localStorage.getItem("dppe_user") || "null"
      );
    } catch {
      savedUser = null;
    }

    if (!savedUser || !savedUser.email) {
      window.location.href = "/login";
      return;
    }

    if (!selectedApp || Object.keys(choices).length === 0) {
      setError(
        "Please make at least one permission choice before saving your draft."
      );
      setNotice("");
      return;
    }

    const userEmail = savedUser.email.toLowerCase();

    const drafts = loadDrafts();

    const updatedDrafts = drafts.filter(
      (draft) =>
        !(
          draft.userEmail === userEmail &&
          String(draft.appId) === String(selectedApp.id)
        )
    );

    updatedDrafts.unshift({
      userEmail,
      appId: selectedApp.id,
      appName,
      choices,
      updatedAt: new Date().toISOString(),
    });

    storeDrafts(updatedDrafts);

    setError("");
    setNotice(
      "Draft saved successfully. You can continue later."
    );
  }

  /* SAVE REVIEW */
  function handleSave() {
    let savedUser = null;

    try {
      savedUser = JSON.parse(
        localStorage.getItem("dppe_user") || "null"
      );
    } catch {
      savedUser = null;
    }

    if (!savedUser || !savedUser.email) {
      window.location.href = "/login";
      return;
    }

    if (!validate()) return;

    const outcome = evaluate();
    const userEmail = savedUser.email.toLowerCase();

    const review = {
      id: Date.now(),
      userEmail,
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
      // Keep all reviews for review history
      const history = JSON.parse(
        localStorage.getItem("pw_reviews") || "[]"
      );

      if (!Array.isArray(history)) {
        throw new Error("Invalid review history");
      }

      const updatedHistory = [review, ...history];

      localStorage.setItem(
        "pw_reviews",
        JSON.stringify(updatedHistory)
      );

      // Record review submission
      recordActivity({
        userEmail,
        type: "review",
        action: "Submitted Review",
        appId: selectedApp?.id,
        appName,
        score: outcome.score,
        total: outcome.total,
      });

      // Keep latest review for My Reviews
      localStorage.setItem(
        "pw_current_review",
        JSON.stringify([review])
      );

      // Mark app as reviewed
      if (selectedApp) {
        localStorage.setItem(
          `reviewed_${userEmail}_${selectedApp.id}`,
          "yes"
        );
      }

      // Remove only this user's draft for this app
      const remainingDrafts = loadDrafts().filter(
        (draft) =>
          !(
            draft.userEmail === userEmail &&
            String(draft.appId) === String(selectedApp?.id)
          )
      );

      storeDrafts(remainingDrafts);

      setReviews([review]);

      // Redirect to My Reviews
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

              {/* LOGIN / LOGOUT */}
              {user ? (
                  <button
                      type="button"
                      className="dppe-logout-button"
                      onClick={() => {
                          localStorage.removeItem('dppe_user');
                          setUser(null);
                          setReviews([]);
                      }}
                  >
                      Logout
                  </button>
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
              <strong>
                {decided} of {total} decisions made
              </strong>

              <span
                className={
                  "pw-chip " +
                  (isComplete ? "pw-chip-ok" : "pw-chip-warn")
                }
              >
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
                className={
                  "pw-bar-fill " +
                  (isComplete ? "pw-bar-done" : "")
                }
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
                    <span
                      className={
                        "pw-chip " +
                        (value === "allow"
                          ? "pw-chip-ok"
                          : "pw-chip-deny")
                      }
                    >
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
                  <p
                    className={
                      "pw-feedback " +
                      (row.correct ? "pw-good" : "pw-bad")
                    }
                  >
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
              onClick={handleSaveDraft}
            >
              Save Draft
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

            <div className="dppe-footer-links">
              <strong>EXPLORE</strong>
              <a href="/">Home</a>
              <a href="/apps">Scenario directory</a>
              <a href="/my-reviews">My reviews</a>
            </div>

            <div className="dppe-footer-links">
              <strong>LEARN</strong>
              <a href="/about">About the project</a>
              <a href="/about#permission-guide">Permission guide</a>
              <a href="/about#faq">FAQs</a>
            </div>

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
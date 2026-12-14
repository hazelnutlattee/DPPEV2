
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'pw_current_review';

function loadReviews() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.slice(0, 1) : [];
    } catch {
        return [];
    }
}

function storeReviews(reviews) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

export default function MyReviews() {
    const [reviews, setReviews] = useState([]);
    const [user, setUser] = useState(null);
    const [showNotice, setShowNotice] = useState(false);
    const [theme, setTheme] = useState('light');

    const [editingId, setEditingId] = useState(null);
    const [editChoices, setEditChoices] = useState({});
    const [expandedId, setExpandedId] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    const [notice, setNotice] = useState('');

    useEffect(() => {
        document.title = 'My Reviews - DPPE';

        setReviews(loadReviews());

        const savedUser = localStorage.getItem('dppe_user');

        if (savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);

                if (parsedUser) {
                    setUser(parsedUser);
                    setShowNotice(false);
                } else {
                    localStorage.removeItem('dppe_user');
                    setUser(null);
                    setShowNotice(true);
                }
            } catch {
                localStorage.removeItem('dppe_user');
                setUser(null);
                setShowNotice(true);
            }
        } else {
            setUser(null);
            setShowNotice(true);
        }

        const savedTheme = localStorage.getItem('dppe_theme') || 'light';
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const handleAcceptNotice = () => {
        window.location.href = '/login';
    };

    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';

        setTheme(newTheme);
        localStorage.setItem('dppe_theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    function startEdit(review) {
        setEditingId(review.id);

        const choices = {};

        (Array.isArray(review.choices) ? review.choices : []).forEach((item) => {
            choices[item.label] = item.choice;
        });

        setEditChoices(choices);
        setExpandedId(review.id);
        setNotice('');
    }

    function handleEditChoice(label, value) {
        setEditChoices((previous) => ({
            ...previous,
            [label]: value,
        }));
    }

    function saveEdit(review) {
        const originalChoices = Array.isArray(review.choices)
            ? review.choices
            : [];

        const updatedChoices = originalChoices.map((item) => ({
            ...item,
            choice: editChoices[item.label] || item.choice,
        }));

        const updatedReview = {
            ...review,
            choices: updatedChoices,
        };

        const next = reviews.map((item) =>
            item.id === review.id ? updatedReview : item
        );

        setReviews(next);
        storeReviews(next);
        setEditingId(null);
        setNotice('Review updated successfully.');
    }

    function confirmDelete() {
        if (!pendingDelete) return;

        const next = reviews.filter(
            (review) => review.id !== pendingDelete.id
        );

        setReviews(next);
        storeReviews(next);
        setPendingDelete(null);
        setNotice('Review deleted successfully.');
    }

    const totalReviews = reviews.length;

    const reviewedApps = new Set(
        reviews.map((review) => review.appName)
    ).size;

    const totalAllow = reviews.reduce(
        (total, review) =>
            total + (Array.isArray(review.choices)
                ? review.choices.filter((item) => item.choice === 'allow').length
                : 0),
        0
    );

    const totalDeny = reviews.reduce(
        (total, review) =>
            total + (Array.isArray(review.choices)
                ? review.choices.filter((item) => item.choice === 'deny').length
                : 0),
        0
    );

    return (
        <>
            {showNotice && (
                <div className="simulation-modal-overlay">
                    <div className="simulation-modal">
                        <div className="simulation-modal-icon">
                            ⚠️
                        </div>

                        <h2>Login Required</h2>

                        <p className="simulation-modal-intro">
                            Before viewing your saved reviews, please log in to your account.
                        </p>

                        <div className="simulation-modal-content">
                            <p>
                                You need to log in to access your My Reviews page.
                            </p>

                            <p>
                                Your saved permission reviews will be available after you log in.
                            </p>
                        </div>

                        <button
                            className="simulation-modal-button"
                            onClick={handleAcceptNotice}
                        >
                            I Understand — Continue
                        </button>
                    </div>
                </div>
            )}

            {/* IMPORTANT: MAIN PAGE WRAPPER */}
            <div className={`mr-page ${theme === 'dark' ? 'mr-dark' : ''}`}>

                <style>{`
                    * {
                        box-sizing: border-box;
                    }

                    .mr-page {
                        min-height: 100vh;
                        background: #f4f7fc;
                        color: #1e293b;
                        font-family: Inter, "Segoe UI", Arial, sans-serif;
                        transition: background .25s ease, color .25s ease;
                    }

                    .mr-dark {
                        background: #0f172a;
                        color: #e2e8f0;
                    }

                    /* HEADER */
                    .mr-page .dppe-navbar {
                        position: sticky;
                        top: 0;
                        z-index: 50;
                        background: #ffffff;
                        border-bottom: 1px solid #e2e8f0;
                    }

                    .mr-dark .dppe-navbar {
                        background: #172033;
                        border-color: #334155;
                    }

                    .mr-page .dppe-nav-inner {
                        max-width: 1400px;
                        min-height: 76px;
                        margin: auto;
                        padding: 12px 28px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 20px;
                    }

                    .mr-page .dppe-brand {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        text-decoration: none;
                        color: #172554;
                        font-size: 19px;
                        font-weight: 800;
                        flex-shrink: 0;
                    }

                    .mr-dark .dppe-brand {
                        color: white;
                    }

                    .mr-page .dppe-brand-icon {
                        width: 38px;
                        height: 38px;
                        display: grid;
                        place-items: center;
                        background: #2563eb;
                        color: white;
                        border-radius: 11px;
                        font-size: 23px;
                    }

                    .mr-page .dppe-brand small {
                        display: block;
                        font-size: 10px;
                        font-weight: 500;
                        color: #64748b;
                    }

                    .mr-page .dppe-nav-links {
                        display: flex;
                        align-items: center;
                        gap: 19px;
                    }

                    .mr-page .dppe-nav-links a {
                        text-decoration: none;
                        color: #475569;
                        font-size: 13px;
                        font-weight: 600;
                    }

                    .mr-dark .dppe-nav-links a {
                        color: #cbd5e1;
                    }

                    .mr-page .dppe-nav-links a:hover {
                        color: #2563eb;
                    }

                    .mr-page .dppe-nav-actions {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                    }

                    .mr-page .dppe-theme-toggle {
                        width: 38px;
                        height: 38px;
                        padding: 0;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        background: transparent !important;
                        border: none !important;
                        outline: none !important;
                        box-shadow: none !important;
                        border-radius: 50%;
                        cursor: pointer;
                        font-size: 19px;
                        appearance: none;
                        -webkit-appearance: none;
                    }

                    .mr-page .dppe-theme-toggle:hover,
                    .mr-page .dppe-theme-toggle:focus,
                    .mr-page .dppe-theme-toggle:focus-visible,
                    .mr-page .dppe-theme-toggle:active {
                        background: transparent !important;
                        border: none !important;
                        outline: none !important;
                        box-shadow: none !important;
                    }

                    .mr-page .dppe-login {
                        color: #2563eb;
                        text-decoration: none;
                        font-weight: 700;
                        font-size: 13px;
                    }

                    .mr-page .dppe-button {
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        background: #2563eb;
                        color: white;
                        text-decoration: none;
                        border-radius: 9px;
                        padding: 11px 16px;
                        font-size: 13px;
                        font-weight: 700;
                    }

                    /* MAIN */
                    .mr-container {
                        max-width: 1150px;
                        margin: auto;
                        padding: 48px 24px 65px;
                    }

                    .mr-heading {
                        margin-bottom: 30px;
                    }

                    .mr-eyebrow {
                        color: #2563eb;
                        font-size: 12px;
                        font-weight: 800;
                        letter-spacing: 1.5px;
                    }

                    .mr-heading h1 {
                        margin: 10px 0;
                        font-size: 34px;
                        color: #172554;
                    }

                    .mr-dark .mr-heading h1,
                    .mr-dark .mr-section-title h2,
                    .mr-dark .mr-top h3 {
                        color: #f8fafc;
                    }

                    .mr-heading p {
                        color: #64748b;
                        line-height: 1.6;
                    }

                    /* SUMMARY */
                    .mr-summary {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 16px;
                        margin-bottom: 38px;
                    }

                    .mr-summary-card {
                        background: white;
                        border: 1px solid #e2e8f0;
                        border-radius: 15px;
                        padding: 22px;
                        box-shadow: 0 3px 12px rgba(15,23,42,.04);
                    }

                    .mr-dark .mr-summary-card,
                    .mr-dark .mr-card {
                        background: #1e293b;
                        border-color: #334155;
                    }

                    .mr-summary-icon {
                        font-size: 23px;
                        margin-bottom: 13px;
                    }

                    .mr-summary-number {
                        font-size: 29px;
                        font-weight: 800;
                        color: #172554;
                    }

                    .mr-dark .mr-summary-number {
                        color: white;
                    }

                    .mr-summary-label {
                        color: #64748b;
                        font-size: 13px;
                        margin-top: 5px;
                    }

                    /* REVIEW CARDS */
                    .mr-section-title {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 12px;
                        margin-bottom: 18px;
                    }

                    .mr-section-title h2 {
                        font-size: 21px;
                        color: #172554;
                        margin: 0;
                    }

                    .mr-section-title span {
                        color: #64748b;
                        font-size: 13px;
                    }

                    .mr-card {
                        background: white;
                        border: 1px solid #dce3ee;
                        border-radius: 15px;
                        padding: 23px;
                        margin-bottom: 17px;
                        box-shadow: 0 3px 12px rgba(15,23,42,.04);
                    }

                    .mr-top,
                    .mr-footer {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 12px;
                        flex-wrap: wrap;
                    }

                    .mr-top h3 {
                        margin: 0;
                        font-size: 19px;
                        color: #172554;
                    }

                    .mr-category {
                        color: #64748b;
                        font-size: 13px;
                        margin-top: 7px;
                    }

                    .mr-score {
                        background: #dbeafe;
                        color: #1d4ed8;
                        border-radius: 20px;
                        padding: 7px 13px;
                        font-size: 13px;
                        font-weight: 800;
                    }

                    .mr-progress-track {
                        height: 8px;
                        border-radius: 20px;
                        background: #e2e8f0;
                        overflow: hidden;
                        margin: 19px 0 12px;
                    }

                    .mr-progress-fill {
                        height: 100%;
                        background: #16a34a;
                        border-radius: 20px;
                    }

                    .mr-permission-summary {
                        display: flex;
                        justify-content: space-between;
                        gap: 12px;
                        flex-wrap: wrap;
                        font-size: 13px;
                        margin-bottom: 18px;
                    }

                    .mr-allow {
                        color: #16a34a;
                        font-weight: 700;
                    }

                    .mr-deny {
                        color: #dc2626;
                        font-weight: 700;
                    }

                    .mr-date {
                        color: #64748b;
                        font-size: 12px;
                    }

                    .mr-actions {
                        display: flex;
                        gap: 8px;
                        flex-wrap: wrap;
                    }

                    .mr-btn {
                        border: 0;
                        border-radius: 8px;
                        padding: 10px 14px;
                        font-weight: 700;
                        font-size: 12px;
                        cursor: pointer;
                    }

                    .mr-view {
                        background: #dbeafe;
                        color: #1d4ed8;
                    }

                    .mr-edit {
                        background: #2563eb;
                        color: white;
                    }

                    .mr-delete {
                        background: #fee2e2;
                        color: #dc2626;
                    }

                    .mr-save {
                        background: #16a34a;
                        color: white;
                    }

                    .mr-cancel {
                        background: #e2e8f0;
                        color: #334155;
                    }

                    .mr-list {
                        list-style: none;
                        padding: 0;
                        margin: 18px 0;
                        border-top: 1px solid #e2e8f0;
                    }

                    .mr-dark .mr-list {
                        border-color: #334155;
                    }

                    .mr-list li {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 12px;
                        padding: 13px 0;
                        border-bottom: 1px solid #e2e8f0;
                        font-size: 14px;
                    }

                    .mr-dark .mr-list li {
                        border-color: #334155;
                    }

                    .mr-list select {
                        padding: 8px;
                        border: 1px solid #cbd5e1;
                        border-radius: 7px;
                        background: white;
                        color: #1e293b;
                    }

                    .mr-empty {
                        text-align: center;
                        padding: 55px 20px;
                        color: #64748b;
                    }

                    .mr-empty h3 {
                        color: #172554;
                    }

                    .mr-dark .mr-empty h3 {
                        color: white;
                    }

                    .mr-empty a {
                        display: inline-block;
                        margin-top: 12px;
                        background: #2563eb;
                        color: white;
                        text-decoration: none;
                        padding: 11px 17px;
                        border-radius: 8px;
                        font-weight: 700;
                    }

                    .mr-notice {
                        background: #dcfce7;
                        color: #166534;
                        padding: 13px 16px;
                        border-radius: 9px;
                        margin-bottom: 18px;
                    }

                    /* DELETE MODAL */
                    .mr-overlay {
                        position: fixed;
                        inset: 0;
                        background: rgba(15,23,42,.6);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 18px;
                        z-index: 100;
                    }

                    .mr-modal {
                        background: white;
                        color: #1e293b;
                        border-radius: 14px;
                        padding: 24px;
                        width: 100%;
                        max-width: 390px;
                    }

                    .mr-modal h3 {
                        margin-top: 0;
                    }

                    .mr-modal p {
                        color: #64748b;
                        line-height: 1.5;
                    }

                    /* FOOTER */
                    .mr-page .dppe-footer {
                        background: #ffffff;
                        color: #475569;
                        padding: 48px 28px 0;
                        border-top: 1px solid #e2e8f0;
                        transition: background .25s ease, color .25s ease;
                    }

                    .mr-page .dppe-footer-brand .dppe-brand {
                        color: #172554;
                        margin-bottom: 17px;
                    }

                    .mr-page .dppe-footer-brand .dppe-brand small {
                        color: #64748b;
                    }

                    .mr-page .dppe-footer-brand p {
                        color: #64748b;
                        font-size: 13px;
                        line-height: 1.8;
                        max-width: 310px;
                    }

                    .mr-page .dppe-footer-links,
                    .mr-page .dppe-footer-risk-levels {
                        display: flex;
                        flex-direction: column;
                        gap: 13px;
                    }

                    .mr-page .dppe-footer-links strong,
                    .mr-page .dppe-footer-risk-levels strong {
                        color: #172554;
                        font-size: 12px;
                        letter-spacing: 1px;
                        margin-bottom: 5px;
                    }

                    .mr-page .dppe-footer-links a {
                        color: #64748b;
                        text-decoration: none;
                        font-size: 13px;
                    }

                    .mr-page .dppe-footer-links a:hover {
                        color: #2563eb;
                    }

                    .mr-page .dppe-risk-item {
                        display: flex;
                        align-items: center;
                        gap: 9px;
                        color: #64748b;
                        font-size: 12px;
                    }

                    .mr-page .dot {
                        width: 8px;
                        height: 8px;
                        border-radius: 50%;
                        flex-shrink: 0;
                    }

                    .mr-page .dot-low { background: #22c55e; }
                    .mr-page .dot-moderate { background: #eab308; }
                    .mr-page .dot-elevated { background: #f97316; }
                    .mr-page .dot-high { background: #ef4444; }

                    .mr-page .dppe-footer-bottom {
                        max-width: 1250px;
                        margin: auto;
                        border-top: 1px solid #e2e8f0;
                        padding: 20px 0;
                        color: #64748b;
                        font-size: 12px;
                    }

                    /* DARK MODE */
                    .mr-dark .dppe-footer {
                        background: #101c35;
                        color: #cbd5e1;
                        border-top-color: #334155;
                    }

                    .mr-dark .dppe-footer-brand .dppe-brand {
                        color: #ffffff;
                    }

                    .mr-dark .dppe-footer-brand .dppe-brand small,
                    .mr-dark .dppe-footer-brand p {
                        color: #94a3b8;
                    }

                    .mr-dark .dppe-footer-links strong,
                    .mr-dark .dppe-footer-risk-levels strong {
                        color: #ffffff;
                    }

                    .mr-dark .dppe-footer-links a,
                    .mr-dark .dppe-risk-item {
                        color: #94a3b8;
                    }

                    .mr-dark .dppe-footer-links a:hover {
                        color: #ffffff;
                    }

                    .mr-dark .dppe-footer-bottom {
                        border-top-color: #334155;
                        color: #94a3b8;
                    }

                    /* RESPONSIVE */
                    @media (max-width: 1000px) {
                        .mr-page .dppe-nav-links {
                            display: none;
                        }

                        .mr-page .dppe-footer-inner {
                            grid-template-columns: repeat(2, 1fr);
                        }

                        .mr-summary {
                            grid-template-columns: repeat(2, 1fr);
                        }
                    }

                    @media (min-width: 1001px) {
                        .mr-page .dppe-footer-inner {
                            max-width: 1250px;
                            margin: auto;
                            display: grid;
                            grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
                            gap: 35px;
                            padding-bottom: 38px;
                        }
                    }

                    @media (max-width: 600px) {
                        .mr-page .dppe-nav-inner {
                            padding: 12px 16px;
                        }

                        .mr-container {
                            padding: 35px 16px 45px;
                        }

                        .mr-heading h1 {
                            font-size: 28px;
                        }

                        .mr-summary {
                            grid-template-columns: 1fr 1fr;
                            gap: 10px;
                        }

                        .mr-summary-card {
                            padding: 15px;
                        }

                        .mr-page .dppe-footer-inner {
                            grid-template-columns: 1fr;
                        }

                        .mr-card {
                            padding: 17px;
                        }
                    }
                `}</style>

                {/* HEADER */}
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
                                {theme === 'light' ? '🌙' : '☀️'}
                            </button>

                            {user ? (
                                <a href="/dashboard" className="dppe-button">
                                    Dashboard <span>→</span>
                                </a>
                            ) : (
                                <>
                                    <a href="/login" className="dppe-login">Log in</a>
                                    <a href="/register" className="dppe-button">
                                        Get Started <span>→</span>
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* MAIN CONTENT */}
                <main className="mr-container">
                    <div className="mr-heading">
                        <span className="mr-eyebrow">
                            DPPE · DIGITAL PRIVACY EXPLORER
                        </span>
                        <h1>My Reviews</h1>
                        <p>
                            View, edit and manage your saved permission reviews.
                        </p>
                    </div>

                    {/* SUMMARY CARDS */}
                    <div className="mr-summary">
                        <div className="mr-summary-card">
                            <div className="mr-summary-icon">📋</div>
                            <div className="mr-summary-number">{totalReviews}</div>
                            <div className="mr-summary-label">Total Reviews</div>
                        </div>

                        <div className="mr-summary-card">
                            <div className="mr-summary-icon">📱</div>
                            <div className="mr-summary-number">{reviewedApps}</div>
                            <div className="mr-summary-label">Apps Reviewed</div>
                        </div>

                        <div className="mr-summary-card">
                            <div className="mr-summary-icon">✅</div>
                            <div className="mr-summary-number">{totalAllow}</div>
                            <div className="mr-summary-label">Permissions Allowed</div>
                        </div>

                        <div className="mr-summary-card">
                            <div className="mr-summary-icon">🚫</div>
                            <div className="mr-summary-number">{totalDeny}</div>
                            <div className="mr-summary-label">Permissions Denied</div>
                        </div>
                    </div>

                    {/* SAVED REVIEWS */}
                    <div className="mr-section-title">
                        <h2>Your Saved Reviews</h2>
                        <span>{totalReviews} saved</span>
                    </div>

                    {notice && <div className="mr-notice">{notice}</div>}

                    {reviews.length === 0 ? (
                        <div className="mr-card mr-empty">
                            <h3>No reviews yet</h3>
                            <p>
                                Complete a Permission Workbench review and save it here.
                            </p>
                            <a href="/apps">Explore Apps</a>
                        </div>
                    ) : (
                        reviews.map((review) => {
                            const choices = Array.isArray(review.choices)
                                ? review.choices
                                : [];

                            const allowCount = choices.filter(
                                (item) => item.choice === 'allow'
                            ).length;

                            const denyCount = choices.filter(
                                (item) => item.choice === 'deny'
                            ).length;

                            const score = Number(review.score) || 0;
                            const reviewTotal = Number(review.total) || choices.length;

                            const percentage = reviewTotal > 0
                                ? Math.min(100, Math.max(0, (score / reviewTotal) * 100))
                                : 0;

                            return (
                                <section className="mr-card" key={review.id}>
                                    <div className="mr-top">
                                        <div>
                                            <h3>{review.appName || 'Unnamed App'}</h3>
                                            <div className="mr-category">
                                                Permission review
                                            </div>
                                        </div>

                                        <span className="mr-score">
                                            {review.score ?? 0} / {review.total ?? choices.length}
                                        </span>
                                    </div>

                                    <div className="mr-progress-track">
                                        <div
                                            className="mr-progress-fill"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>

                                    <div className="mr-permission-summary">
                                        <span className="mr-allow">Allow: {allowCount}</span>
                                        <span className="mr-deny">Deny: {denyCount}</span>
                                        <span>Total: {choices.length} permissions</span>
                                    </div>

                                    {expandedId === review.id && (
                                        <ul className="mr-list">
                                            {choices.map((item) => (
                                                <li key={item.label}>
                                                    <strong>{item.label}</strong>

                                                    {editingId === review.id ? (
                                                        <select
                                                            value={editChoices[item.label] || item.choice}
                                                            onChange={(e) =>
                                                                handleEditChoice(
                                                                    item.label,
                                                                    e.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="allow">Allow</option>
                                                            <option value="deny">Deny</option>
                                                        </select>
                                                    ) : (
                                                        <span
                                                            className={
                                                                item.choice === 'allow'
                                                                    ? 'mr-allow'
                                                                    : 'mr-deny'
                                                            }
                                                        >
                                                            {item.choice === 'allow' ? 'Allow' : 'Deny'}
                                                        </span>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="mr-footer">
                                        <span className="mr-date">
                                            Saved: {review.savedAt || 'Date unavailable'}
                                        </span>

                                        <div className="mr-actions">
                                            <button
                                                className="mr-btn mr-view"
                                                onClick={() =>
                                                    setExpandedId(
                                                        expandedId === review.id ? null : review.id
                                                    )
                                                }
                                            >
                                                {expandedId === review.id
                                                    ? 'Hide Details'
                                                    : 'View Details'}
                                            </button>

                                            {editingId === review.id ? (
                                                <>
                                                    <button
                                                        className="mr-btn mr-save"
                                                        onClick={() => saveEdit(review)}
                                                    >
                                                        Save Changes
                                                    </button>

                                                    <button
                                                        className="mr-btn mr-cancel"
                                                        onClick={() => setEditingId(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    className="mr-btn mr-edit"
                                                    onClick={() => startEdit(review)}
                                                >
                                                    Edit
                                                </button>
                                            )}

                                            <button
                                                className="mr-btn mr-delete"
                                                onClick={() => setPendingDelete(review)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            );
                        })
                    )}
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

                {/* DELETE CONFIRMATION */}
                {pendingDelete && (
                    <div
                        className="mr-overlay"
                        onClick={() => setPendingDelete(null)}
                    >
                        <div
                            className="mr-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3>Delete this review?</h3>

                            <p>
                                Are you sure you want to delete the review for{' '}
                                <strong>{pendingDelete.appName}</strong>?
                            </p>

                            <div className="mr-actions">
                                <button
                                    className="mr-btn mr-cancel"
                                    onClick={() => setPendingDelete(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="mr-btn mr-delete"
                                    onClick={confirmDelete}
                                >
                                    Delete Review
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </>
    );
}

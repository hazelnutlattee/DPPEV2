import { useEffect, useState } from 'react';
import { scenarios } from '../data/scenarios';
import '../myReview.css';

const STORAGE_KEY = 'pw_reviews';


function loadReviews(userEmail) {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];

        if (!Array.isArray(parsed) || !userEmail) {
            return [];
        }

        const userReviews = parsed.filter(
            (review) =>
                review.userEmail?.toLowerCase() === userEmail.toLowerCase()
        );

        // Sort newest review first
        userReviews.sort(
            (a, b) => Number(b.id) - Number(a.id)
        );

        // Keep only the latest review for each app
        const latestReviews = new Map();

        userReviews.forEach((review) => {
            const appKey = (review.appName || 'Unnamed App')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            if (!latestReviews.has(appKey)) {
                latestReviews.set(appKey, review);
            }
        });

        return Array.from(latestReviews.values());

    } catch {
        return [];
    }
}


function storeReviews(reviews) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
        console.log('Unable to save reviews.');
    }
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
    const [deletedReview, setDeletedReview] = useState(null);
    const [notice, setNotice] = useState('');
    
    useEffect(() => {
        document.title = 'My Reviews - DPPE';

        const savedUser = localStorage.getItem('dppe_user');

        if (savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);

                if (parsedUser) {
                    setUser(parsedUser);
                    setReviews(loadReviews(parsedUser.email));
                    setShowNotice(false);
                } else {
                    localStorage.removeItem('dppe_user');
                    setUser(null);
                    setReviews([]);
                    setShowNotice(true);
                }
            } catch {
                localStorage.removeItem('dppe_user');
                setUser(null);
                setReviews([]);
                setShowNotice(true);
            }
        } else {
            setUser(null);
            setReviews([]);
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

            const app = scenarios.find(
                (item) => item.name === review.appName
            );

            if (!app) {
                setNotice('Unable to find app requirements.');
                return;
            }

            const updatedChoices = originalChoices.map((item) => {
                const requirement = app.requested.find(
                    (permission) => permission.permission === item.label
                );

                const expectedChoice = requirement?.recommended
                    ? 'allow'
                    : 'deny';

                const selectedChoice = (
                    editChoices[item.label] || item.choice
                ).toLowerCase();

                return {
                    ...item,
                    choice: selectedChoice,
                    correct: selectedChoice === expectedChoice,
                };
            });

            const updatedScore = updatedChoices.filter(
                (item) => item.correct
            ).length;

            const updatedReview = {
                ...review,
                choices: updatedChoices,
                score: updatedScore,
                total: updatedChoices.length,
            };

            const allReviews = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || '[]'
            );

            const updatedAllReviews = allReviews.map((item) =>
                item.id === review.id &&
                item.userEmail?.toLowerCase() === user.email.toLowerCase()
                    ? updatedReview
                    : item
            );

            storeReviews(updatedAllReviews);

            const next = reviews.map((item) =>
                item.id === review.id ? updatedReview : item
            );

            setReviews(next);
            setEditingId(null);
            setNotice('Review and score updated successfully.');
        }
   
        function confirmDelete() {
            if (!pendingDelete || !user) return;

            const allReviews = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || '[]'
            );

            const removedReviews = allReviews.filter(
                (review) =>
                    review.appName === pendingDelete.appName &&
                    review.userEmail?.toLowerCase() === user.email.toLowerCase()
            );

            const updatedAllReviews = allReviews.filter(
                (review) =>
                    !(
                        review.appName === pendingDelete.appName &&
                        review.userEmail?.toLowerCase() === user.email.toLowerCase()
                    )
            );

            setDeletedReview(removedReviews);
            console.log('Deleted reviews:', removedReviews);

            storeReviews(updatedAllReviews);

            const deletedApp = scenarios.find(
                (app) => app.name === pendingDelete.appName
            );

            if (deletedApp) {
                localStorage.removeItem(
                    `reviewed_${user.email}_${deletedApp.id}`
                );
            }

            setReviews(loadReviews(user.email));
            setPendingDelete(null);
            setNotice('Review deleted successfully.');
        }

                function handleUndoDelete() {
            if (!deletedReview || !user) return;

            const allReviews = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || '[]'
            );

            const restoredReviews = [
                ...allReviews,
                ...deletedReview
            ];

            storeReviews(restoredReviews);
            setReviews(loadReviews(user.email));

            deletedReview.forEach((review) => {
                const app = scenarios.find(
                    (item) => item.name === review.appName
                );

                if (app) {
                    localStorage.setItem(
                        `reviewed_${user.email}_${app.id}`,
                        'true'
                    );
                }
            });

            setDeletedReview(null);
            setNotice('Review restored successfully.');
        }


    const totalReviews = reviews.length;

    const reviewedApps = new Set(
        reviews.map((review) => review.appName)
    ).size;

    const totalApps = scenarios.length;

    const learningProgress = totalApps > 0
    ? Math.round((reviewedApps / totalApps) * 100)
    : 0;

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
                        <br></br>
                        <button
                            type="button"
                            className="mr-btn mr-view no-print"
                            onClick={() => window.print()}
                            disabled={editingId !== null}
                            title={editingId !== null ? 'Save or cancel your edit before printing' : 'Print all saved reviews'}
                        >
                            Print Reviews
                        </button>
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


                        <div className="mr-summary-card">
                            <div className="mr-summary-icon">📈</div>
                            <div className="mr-summary-number">
                                {learningProgress}%
                            </div>
                            <div className="mr-summary-label">Learning Progress</div>

                            <div className="mr-learning-track">
                                <div
                                    className="mr-learning-fill"
                                    style={{ width: `${learningProgress}%` }}
                                />
                            </div>
                        </div>

                    </div>

                    {/* SAVED REVIEWS */}
                    <div className="mr-section-title">
                        <h2>Your Saved Reviews</h2>
                        <span>{totalReviews} saved</span>
                    </div>

                    {notice && (
                                <div className="mr-undo-notice">
                                    <span>{notice}</span>

                                    {deletedReview && (
                                        <button
                                            type="button"
                                            onClick={handleUndoDelete}
                                            className="mr-undo-btn"
                                        >
                                            Undo
                                        </button>
                                    )}
                                </div>
                            )}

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

                            const percentage = choices.length > 0
                                ? (allowCount / choices.length) * 100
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

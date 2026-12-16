
import { useEffect, useState, useRef } from 'react';
import {
    BookOpen,
    Building2,
    PartyPopper,
    MapPin,
    Camera,
    Mic,
    Bell
} from 'lucide-react';
import { scenarios } from '../data/scenarios';

const categoryIcons = {
    Learning: BookOpen,
    'Campus Services': Building2,
    'Social Activities': PartyPopper,
};

const permissionIcons = {
    Location: MapPin,
    Camera: Camera,
    Microphone: Mic,
    Notifications: Bell,
};

const ACTIVITY_KEY = 'dppe_activities';

export default function ScenarioDetail({ id }) {
    const [theme, setTheme] = useState(() => localStorage.getItem('dppe_theme') || 'light');

    const activityLogged = useRef(false);

    let app = null;
    for (let i = 0; i < scenarios.length; i++) {
        if (scenarios[i].id === Number(id)) {
            app = scenarios[i];
        }
    }

    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    useEffect(() => {
        document.title = app ? app.name + ' - Scenario Details' : 'Unknown scenario';
    }, [app]);

    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('dppe_theme', newTheme);
    };

    const shownId = app ? 'A' + String(app.id).padStart(3, '0') : id;
    const CategoryIcon = app ? categoryIcons[app.category] : null;

    // Check whether this app has a saved review
    let isReviewed = false;

    if (app) {
        try {
            const reviews = JSON.parse(
                localStorage.getItem('pw_reviews') || '[]'
            );

            isReviewed = Array.isArray(reviews) &&
                reviews.some((review) => review.appName === app.name);
        } catch {
            isReviewed = false;
        }
    }

    // Check whether this app has an unfinished draft
    let isDraft = false;

    if (app) {
        try {
            const drafts = JSON.parse(
                localStorage.getItem('pw_drafts') || '[]'
            );

            isDraft = Array.isArray(drafts) &&
                drafts.some((draft) => String(draft.appId) === String(app.id));
        } catch {
            isDraft = false;
        }
    }

    // Same order as the directory page: Reviewed, then Draft, then Not Reviewed
    const statusLabel = isReviewed ? 'Reviewed' : isDraft ? 'Draft' : 'Not Reviewed';
    const statusClass = isReviewed
        ? 'dsd-status-reviewed'
        : isDraft
        ? 'dsd-status-draft'
        : 'dsd-status-pending';
        
    // Record scenario viewing activity
    useEffect(() => {
        if (!app || activityLogged.current) {
            return;
        }

        try {
            const allActivities = JSON.parse(
                localStorage.getItem(ACTIVITY_KEY) || '[]'
            );

            if (!Array.isArray(allActivities)) {
                throw new Error('Invalid activity data');
            }

            allActivities.push({
                id: Date.now() + Math.random(),
                type: 'scenario',
                action: 'Viewed Scenario',
                appId: app.id,
                appName: app.name,
                timestamp: new Date().toISOString(),
            });

            localStorage.setItem(
                ACTIVITY_KEY,
                JSON.stringify(allActivities)
            );

            activityLogged.current = true;
        } catch (error) {
            console.error('Unable to record scenario activity:', error);
        }
    }, [app]);

    // Open Permission Workbench
    const handleOpenWorkbench = () => {
        if (app) {
            window.location.href = '/permission-workbench?id=' + app.id;
        }
    };

    return (
        <>
            <div className="dppe-page">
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

                            {/* THEME TOGGLE */}
                            <button
                                type="button"
                                className="dppe-theme-toggle"
                                onClick={handleThemeToggle}
                                aria-label="Toggle light and dark mode"
                                title="Toggle theme"
                            >
                                {theme === 'light' ? '🌙' : '☀️'}
                            </button>

                        </div>
                    </div>
                </header>

                <main className="dppe-section-inner dsd-main">
                    {app === null ? (
                        <section className="dsd-unknown" role="alert">
                            <h1> Unknown scenario ID</h1>
                            <p>We could not find a scenario with ID "{id}".</p>
                            <div className="dppe-hero-buttons">
                                <a className="dppe-button" href="/apps">Back to directory</a>
                                <a className="dppe-secondary-button" href="/">Back to home</a>
                                <a className="dppe-secondary-button" href="/my-reviews">My Reviews</a>
                            </div>
                        </section>
                    ) : (
                        <>
                            <nav aria-label="Breadcrumb" className="dsd-breadcrumb">
                                <a href="/">Home</a> / <a href="/apps">Scenarios</a> / <span aria-current="page">{shownId}</span>
                            </nav>

                            <section className="dsd-header">
                                <div className="dsd-image">
                                    {app.image && !imageFailed ? (
                                        <img
                                            src={app.image}
                                            alt={app.name + ' app screen'}
                                            onError={() => setImageFailed(true)}
                                        />
                                    ) : (
                                        <span role="img" aria-label={app.name + ' app icon'}>
                                            <CategoryIcon size={72} strokeWidth={1.5} aria-hidden="true" />
                                        </span>
                                    )}
                                </div>

                                <div className="dsd-info">
                                    <div className="dppe-sc-meta-row">
                                        <span className="dppe-sc-chip">{shownId}</span>
                                        <span className="dppe-sc-chip">{app.category}</span>
                                        <span className={'dppe-sc-status-chip ' + statusClass}>{statusLabel}</span>
                                    </div>

                                    <h1>{app.name}</h1>
                                    <p>Task: {app.description}</p>

                                    <div>
                                        <button
                                            type="button"
                                            className="dppe-button"
                                            onClick={handleOpenWorkbench}
                                        >
                                            Open Workbench for {app.name}
                                        </button>
                                    </div>
                                </div>
                            </section>

                            <section aria-labelledby="requests-heading">
                                <h2 id="requests-heading">Permission requests ({app.requested.length})</h2>

                                <div className="dsd-grid">
                                    {app.requested.map((request) => {
                                        const PermissionIcon = permissionIcons[request.permission];

                                        return (
                                            <article className="dppe-info-box" key={request.permission}>
                                                <h3>
                                                    <PermissionIcon size={20} aria-hidden="true" /> {request.permission}
                                                </h3>
                                                <p>Purpose: {request.purpose}</p>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>

                            <section aria-labelledby="features-heading">
                                <h2 id="features-heading">Features and what they need</h2>

                                {app.features.map((feature) => (
                                    <div className="dsd-feature" key={feature.label}>
                                        <span>{feature.label}</span>

                                        <span className="dppe-sc-chip">
                                            {feature.requires.length === 0 ? (
                                                'Needs: nothing'
                                            ) : (
                                                <>
                                                    Needs:{' '}
                                                    {feature.requires.map((name) => {
                                                        const Icon = permissionIcons[name];

                                                        return (
                                                            <span key={name} className="dsd-need">
                                                                <Icon size={14} aria-hidden="true" /> {name}
                                                            </span>
                                                        );
                                                    })}
                                                </>
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </section>
                        </>
                    )}
                </main>

                {/* FOOTER */}
                <footer className="dppe-footer">
                    <div className="dppe-footer-inner">

                        {/* BRAND */}
                        <div className="dppe-footer-brand">
                            <a href="/" className="dppe-brand">
                                <span className="dppe-brand-icon">◈</span>
                                <span>
                                    DPPE
                                    <small>Digital Privacy Explorer</small>
                                </span>
                            </a>

                            <p>
                                Helping users understand app permissions
                                and make informed privacy decisions.
                            </p>
                        </div>

                        {/* QUICK LINKS */}
                        <div className="dppe-footer-links">
                            <strong>QUICK LINKS</strong>
                            <a href="/">Home</a>
                            <a href="/apps">Scenario Directory</a>
                            <a href="/my-reviews">My Reviews</a>
                            <a href="/about">About & Help</a>
                        </div>

                    </div>

                    {/* FOOTER BOTTOM */}
                    <div className="dppe-footer-bottom">
                        <span>
                            © {new Date().getFullYear()} DPPE · Digital Privacy Explorer.
                        </span>

                        <span>
                            All applications shown are fictional and created for demonstration purposes.
                        </span>
                    </div>
                </footer>
            </div>
        </>
    );
}

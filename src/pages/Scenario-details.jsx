import { useEffect, useState } from 'react';
import { BookOpen, Building2, PartyPopper, MapPin, Camera, Mic, Bell } from 'lucide-react';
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

export default function ScenarioDetail({ id }) {
    const [theme, setTheme] = useState(() => localStorage.getItem('dppe_theme') || 'light');

    let app = null;
    for (let i = 0; i < scenarios.length; i++) {
        if (scenarios[i].id === Number(id)) {
            app = scenarios[i];
        }
    }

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
    const workbenchUrl = app ? '/permission-workbench?id=' + app.id : '/apps';
    const [user] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('dppe_user'));
        } catch {
            return null;
        }
    });
    return (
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

                        <a href="/permission-workbench">
                            Permission Workbench
                        </a>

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

                        {/* LOGIN / DASHBOARD */}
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

            <main className="dppe-section-inner dsd-main">
                {app === null ? (
                    <section className="dsd-unknown" role="alert">
                        <h1>⚠️ Unknown scenario ID</h1>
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
                            <div className="dsd-image" role="img" aria-label={app.name + ' app icon'}>
                                <CategoryIcon size={72} strokeWidth={1.5} aria-hidden="true" />
                            </div>
                            <div className="dsd-info">
                                <div className="dppe-sc-meta-row">
                                    <span className="dppe-sc-chip">{shownId}</span>
                                    <span className="dppe-sc-chip">{app.category}</span>
                                    <span className="dppe-sc-chip">Not reviewed</span>
                                </div>
                                <h1>{app.name}</h1>
                                <p>Task: {app.description}</p>
                                <div className="dppe-hero-buttons">
                                    <a className="dppe-button" href={workbenchUrl}>Open Workbench for {app.name}</a>
                                    <a className="dppe-secondary-button" href="/my-reviews">My Reviews</a>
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
                                            <h3><PermissionIcon size={20} aria-hidden="true" /> {request.permission}</h3>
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

                        <a href="/about#permission-guide">
                            Permission guide
                        </a>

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
    );
}
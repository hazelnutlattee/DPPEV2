
import { useEffect, useState } from 'react';

const steps = [
    {
        number: '01',
        title: 'Browse the Directory',
        description:
            'Explore different application scenarios and find the application you want to understand.',
    },
    {
        number: '02',
        title: 'Read the Breakdown',
        description:
            'Review permission requests, their purposes and the associated privacy risk levels.',
    },
    {
        number: '03',
        title: 'Share Your Review',
        description:
            'Read community feedback or submit your own review to help other users.',
    },
];

export default function Home() {
    const [user, setUser] = useState(null);
    const [showNotice, setShowNotice] = useState(false);
    const [theme, setTheme] = useState('light');
    const [reviewCount, setReviewCount] = useState(0);

    useEffect(() => {
        // Set page title
        document.title = 'DPPE - Digital Privacy Permission Explorer';

        // Check current login status
        const savedUser = localStorage.getItem('dppe_user');

        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
                setShowNotice(false);
            } catch {
                localStorage.removeItem('dppe_user');
                setUser(null);
                setShowNotice(true);
            }
        } else {
            setUser(null);
            setShowNotice(true);
        }

        // Load reviews submitted by the current user
        if (savedUser) {
            try {
                const parsedUser = JSON.parse(savedUser);
                const allReviews = JSON.parse(
                    localStorage.getItem('pw_reviews') || '[]'
                );

                const userReviews = allReviews.filter(
                    (review) =>
                        review.userEmail?.toLowerCase() ===
                        parsedUser.email?.toLowerCase()
                );

                setReviewCount(userReviews.length);
            } catch {
                setReviewCount(0);
            }
        } else {
            setReviewCount(0);
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('dppe_theme') || 'light';

        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    const handleAcceptNotice = () => {
        setShowNotice(false);
    };

    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';

        setTheme(newTheme);
        localStorage.setItem('dppe_theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

        // Logout function
        const handleLogout = () => {
            localStorage.removeItem('dppe_user');
            setUser(null);
            setReviewCount(0);
            setShowNotice(true);
        };

    return (
        <>
            {/* SIMULATION NOTICE POP-UP */}
            {showNotice && (
                <div className="simulation-modal-overlay">
                    <div className="simulation-modal">
                        <div className="simulation-modal-icon">
                            ⚠️
                        </div>

                        <h2>Simulation Notice</h2>

                        <p className="simulation-modal-intro">
                            Before you start exploring DPPE, please read
                            the following notice.
                        </p>

                        <div className="simulation-modal-content">
                            <p>
                                DPPE is an educational simulation platform
                                that uses fictional applications and
                                simulated permission requests.
                            </p>

                            <p>
                                It does not access your actual camera,
                                microphone, location, or notifications,
                                or collect your device data.
                            </p>

                            <p>
                                All Allow and Deny choices are for
                                demonstration purposes only. They do not
                                grant or revoke real device permissions.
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

            <div className="dppe-page">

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

                            {/* LOGIN / LOGOUT */}
                            {user ? (
                                <button
                                    type="button"
                                    className="dppe-logout-button"
                                    onClick={handleLogout}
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

                <main>

                    {/* HERO / LEARNING PURPOSE */}
                    <section className="dppe-hero" id="home">
                        <div className="dppe-hero-inner">
                           <div className="dppe-hero-content">

                           {/* WELCOME MESSAGE */}
                                {user && (
                                    <div className="dppe-welcome">
                                        <span className="dppe-welcome-label">
                                            ✦ YOUR PERSONAL PRIVACY SPACE
                                        </span>

                                        <h2>
                                            Welcome back,
                                            <span> {user.name}!</span>
                                        </h2>

                                        <p>
                                            Great to see you again. Ready to explore your digital privacy?
                                        </p>
                                    </div>
                                )}

                            <div className="dppe-eyebrow">
                                    <span className="dppe-live-dot"></span>
                                    DIGITAL PRIVACY TRANSPARENCY
                                </div>

                                <h1>
                                    See what an app really <br className="hidden-mobile" />
                                    asks for before you <br className="hidden-mobile" />
                                    install it
                                </h1>

                                <p className="dppe-hero-description">
                                    Understand application permissions, discover
                                    potential privacy risks and make smarter
                                    decisions about your digital privacy.
                                </p>

                                <div className="dppe-hero-buttons">
                                    <a href="/apps" className="dppe-button">
                                        Explore Scenarios
                                        <span>→</span>
                                    </a>

                                    <a href="#about" className="dppe-secondary-button">
                                        Learn More
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* REVIEWED COUNT */}
                    <section className="dppe-stats-box">
                        <div className="dppe-stats-box-inner">
                            <div className="dppe-stat-card">
                                <strong>{reviewCount}</strong>
                                <span>Reviews Submitted</span>
                            </div>
                        </div>
                    </section>

                    {/* ABOUT THE EXPLORER */}
                    <section className="dppe-section dppe-about" id="about">
                        <div className="dppe-section-inner dppe-about-grid">

                            <div className="dppe-about-visual">
                                <div className="dppe-about-card">

                                    <div className="dppe-about-card-top">
                                        <span className="dppe-about-shield">◈</span>
                                        <span className="dppe-about-tag">PRIVACY FIRST</span>
                                    </div>

                                    <div className="dppe-about-visual-title">
                                        Your privacy.
                                        <br />
                                        Your decision.
                                    </div>

                                    <div className="dppe-about-check">
                                        <span>✓</span>
                                        Understand permissions
                                    </div>

                                    <div className="dppe-about-check">
                                        <span>✓</span>
                                        Identify potential risks
                                    </div>

                                    <div className="dppe-about-check">
                                        <span>✓</span>
                                        Make informed choices
                                    </div>

                                    <div className="dppe-about-decoration decoration-one"></div>
                                    <div className="dppe-about-decoration decoration-two"></div>

                                </div>
                            </div>

                            <div className="dppe-about-content">

                                <div className="dppe-eyebrow">
                                    ABOUT THE EXPLORER
                                </div>

                                <h2>
                                    Understand permissions.
                                    <span> Protect your privacy.</span>
                                </h2>

                                <p>
                                    Digital Privacy Permission Explorer (DPPE)
                                    is designed to help users understand the
                                    permissions requested by different
                                    applications.
                                </p>

                                <p>
                                    Instead of accepting permission requests
                                    without understanding them, users can
                                    explore what information an application
                                    may access and identify potential privacy
                                    concerns.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* SIMPLE AND STRAIGHTFORWARD */}
                    <section className="dppe-section dppe-how" id="how-it-works">
                        <div className="dppe-section-inner">

                            <div className="dppe-section-heading">
                                <div className="dppe-eyebrow">
                                    SIMPLE AND STRAIGHTFORWARD
                                </div>

                                <h2>How DPPE works</h2>

                                <p>
                                    Three simple steps to make better
                                    application privacy decisions.
                                </p>
                            </div>

                            <div className="dppe-steps">
                                {steps.map((step) => (
                                    <div className="dppe-step" key={step.number}>

                                        <div className="dppe-step-number">
                                            {step.number}
                                        </div>

                                        <h3>{step.title}</h3>
                                        <p>{step.description}</p>

                                    </div>
                                ))}
                            </div>

                        </div>
                    </section>

                    {/* EXPLORE SCENARIOS CTA */}
                    <section className="dppe-cta-section">
                        <div className="dppe-cta">

                            <div className="dppe-cta-glow"></div>

                            <div className="dppe-cta-content">

                                <div className="dppe-cta-badge">
                                    START EXPLORING
                                </div>

                                <h2>
                                    Know what an app asks for before you tap install
                                </h2>

                                <p>
                                    Open the scenario directory, read each
                                    permission request in plain language,
                                    and add your own privacy review.
                                </p>

                                <div className="dppe-cta-buttons">

                                    <a href="/apps" className="dppe-cta-btn-white">
                                        Open the scenario directory <span>→</span>
                                    </a>

                                    <a href="/about#permission-guide" className="dppe-cta-btn-outline">
                                        Learn how permissions work
                                    </a>

                                </div>
                            </div>
                        </div>
                    </section>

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
        </>
    );
}

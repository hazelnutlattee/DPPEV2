
import { useEffect, useState } from 'react';

// Permission Types Data
const permissionTypes = [
    {
        name: 'Camera',
        risk: 'High',
        desc: 'Allows the app to capture photos and record videos.',
        note: 'May expose your surroundings and personal activities.'
    },
    {
        name: 'Microphone',
        risk: 'High',
        desc: 'Allows the app to record audio through your device microphone.',
        note: 'May expose private conversations and surrounding sounds.'
    },
    {
        name: 'Location',
        risk: 'High',
        desc: 'Allows the app to access your current or precise location.',
        note: 'May reveal your home, workplace and daily movements.'
    },
    {
        name: 'Notification Access',
        risk: 'Elevated',
        desc: 'Allows the app to access notification content from your device.',
        note: 'May expose private messages, personal information and verification codes.'
    }
];

// Exposure Weight Data
const exposureWeights = [
    {
        name: 'Location',
        weight: 3,
        explanation: "May reveal the user's location and movements."
    },
    {
        name: 'Camera',
        weight: 3,
        explanation: 'May expose images and videos of the user or surroundings.'
    },
    {
        name: 'Microphone',
        weight: 3,
        explanation: 'May expose conversations and surrounding audio.'
    },
    {
        name: 'Notifications',
        weight: 1,
        explanation: 'May expose notification content and personal information.'
    }
];

export default function About() {
    const [user, setUser] = useState(null);
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        document.title = 'About & Help - DPPE';

        // Check current login status
        const savedUser = localStorage.getItem('dppe_user');

        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem('dppe_user');
                setUser(null);
            }
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('dppe_theme') || 'light';

        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);

        // Scroll to requested section after page loads
        const scrollToSection = () => {
            const sectionId = decodeURIComponent(
                window.location.hash.substring(1)
            );

            if (sectionId) {
                const targetSection = document.getElementById(sectionId);

                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        };

        const scrollTimer = setTimeout(scrollToSection, 150);

        window.addEventListener('hashchange', scrollToSection);

        return () => {
            clearTimeout(scrollTimer);
            window.removeEventListener('hashchange', scrollToSection);
        };
    }, []);

    // Toggle light and dark theme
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
    };

    return (
        <div className="dppe-page">

            {/* NAVBAR */}
            <header className="dppe-navbar">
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
                        <a href="/about" className="active">
                            About & Help
                        </a>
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

            <main className="dppe-about-page-main">
                <div className="dppe-section-inner">

                    {/* ABOUT & HELP HERO */}
                    <section className="dppe-about-hero">

                        <div
                            className="dppe-eyebrow-badge"
                            style={{
                                background: 'rgba(59, 130, 246, 0.1)',
                                color: '#60a5fa',
                                border: '1px solid rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            ℹ ABOUT & HELP
                        </div>

                        <h1>
                            Privacy should be readable,
                            <br />
                            not buried in a policy
                        </h1>

                        <p>
                            Digital Privacy Permission Explorer exists
                            to make permission requests understandable.
                            It translates the access an app asks for into
                            plain language, rates how much that access
                            exposes, and lets people add what they noticed
                            themselves.
                        </p>

                        <div className="dppe-about-box-grid">

                            <div className="dppe-info-box">
                                <h3>✔ What this platform does</h3>

                                <p>
                                    Breaks every scenario into its permission
                                    requests, explains what each one allows,
                                    assigns a privacy risk level, and allows
                                    users to evaluate their permission decisions.
                                </p>
                            </div>

                            <div className="dppe-info-box">
                                <h3>✖ What it does not do</h3>

                                <p>
                                    It does not scan your device, access
                                    your installed apps or read your
                                    personal accounts. Every application
                                    listed here is fictional and created
                                    for demonstration purposes only.
                                </p>
                            </div>

                            <div className="dppe-info-box">
                                <h3>⚠ Local Simulation Limitations</h3>

                                <p>
                                    DPPE operates as a local educational
                                    simulation. User accounts, permission
                                    decisions, drafts and reviews are managed
                                    using browser localStorage. Application
                                    scenarios are predefined within the
                                    platform. DPPE does not connect to real
                                    mobile applications or control actual
                                    device permissions. Locally stored data
                                    is limited to the current browser and
                                    device and may be lost when browser
                                    data is cleared.
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* SCENARIO RECOMMENDATIONS */}
                    <section
                        className="dppe-about-section"
                        id="scenario-recommendations"
                    >
                        <div className="dppe-eyebrow-badge">
                            SCENARIO RECOMMENDATIONS
                        </div>

                        <h2>Choosing the Right Scenario</h2>

                        <p className="dppe-section-desc">
                            DPPE provides fictional application scenarios
                            across different categories. Users can explore
                            scenarios based on the application's intended
                            purpose and review whether its requested
                            permissions are relevant to its functionality.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            <div className="dppe-perm-guide-card">
                                <h3>Learning Applications</h3>
                                <p className="dppe-pg-desc">
                                    Explore applications designed for
                                    learning, studying and educational
                                    activities.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Campus Services</h3>
                                <p className="dppe-pg-desc">
                                    Explore applications related to
                                    campus services and student activities.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Social Activities</h3>
                                <p className="dppe-pg-desc">
                                    Explore applications designed for
                                    communication and social interaction.
                                </p>
                            </div>

                        </div>

                        <p className="dppe-section-desc">
                            Users should consider whether each requested
                            permission is necessary for the application's
                            main purpose before deciding whether to allow
                            or deny access.
                        </p>
                    </section>

                    {/* HOW TO USE DPPE */}
                    <section
                        className="dppe-about-section"
                        id="how-to-use"
                    >
                        <div className="dppe-eyebrow-badge">
                            USER GUIDE
                        </div>

                        <h2>How to Use DPPE</h2>

                        <p className="dppe-section-desc">
                            Follow these steps to explore application
                            scenarios, evaluate permissions and manage
                            your reviews.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            <div className="dppe-perm-guide-card">
                                <h3>Step 1: Explore Scenarios</h3>
                                <p className="dppe-pg-desc">
                                    Visit the Scenario Directory to browse
                                    the available fictional applications
                                    under Learning, Campus Services and
                                    Social Activities.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Step 2: Select an Application</h3>
                                <p className="dppe-pg-desc">
                                    Choose an application to view its
                                    description, requested permissions
                                    and permission purposes.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Step 3: Make Permission Decisions</h3>
                                <p className="dppe-pg-desc">
                                    Open the Permission Workbench and
                                    select Allow or Deny for each
                                    requested permission.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Step 4: Check Your Choices</h3>
                                <p className="dppe-pg-desc">
                                    Click Check Choices to evaluate
                                    your permission decisions and
                                    view the feedback and score.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Step 5: Save Your Progress</h3>
                                <p className="dppe-pg-desc">
                                    Click Save Draft to continue your
                                    decisions later, or Save Review
                                    to submit your completed review.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Step 6: Manage Your Reviews</h3>
                                <p className="dppe-pg-desc">
                                    Visit My Reviews to view, edit or
                                    delete saved reviews. You can also
                                    restore a recently deleted review
                                    using the Undo option.
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* TEAM MEMBERS & CONTRIBUTION LOG */}
                    <section
                        className="dppe-about-section"
                        id="team-members"
                    >
                        <div className="dppe-eyebrow-badge">
                            OUR TEAM
                        </div>

                        <h2>Meet the Team</h2>

                        <p className="dppe-section-desc">
                            The following table presents the student names,
                            student IDs, assigned roles, and individual
                            contribution logs of each team member involved
                            in developing DPPE.
                        </p>

                        <div className="dppe-team-table-wrapper">
                            <table className="dppe-team-table">
                                <thead>
                                    <tr>
                                        <th>No.</th>
                                        <th>Student Name</th>
                                        <th>Student ID</th>
                                        <th>Role</th>
                                        <th>Contribution Log</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    <tr>
                                        <td>1</td>
                                        <td>Ahmad Syaqir Bin Suhaidie</td>
                                        <td>2026123829</td>
                                        <td>Project Manager & Frontend Logic Developer</td>
                                        <td>
                                            Planned and coordinated project
                                            development, distributed tasks
                                            among team members, monitored
                                            project progress, developed
                                            frontend logic, and managed
                                            page routing and navigation.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>2</td>
                                        <td>Khidir Bin Suhaizad</td>
                                        <td>2026124549</td>
                                        <td>Application Logic & Functionality Developer</td>
                                        <td>
                                            Implemented localStorage
                                            functionality, developed data
                                            storage and retrieval functions,
                                            managed application information,
                                            and supported application
                                            functionality.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>3</td>
                                        <td>Nurin Karmila Binti Kamaruddin</td>
                                        <td>2026132507</td>
                                        <td>Frontend Developer & UI/UX Designer</td>
                                        <td>
                                            Designed the website interface
                                            and visual theme, developed the
                                            Home, About and Help sections,
                                            created shared navigation and
                                            footer components, and maintained
                                            consistent website styling and
                                            user experience.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>4</td>
                                        <td>Nur Ain Zulaikha Binti Sazali</td>
                                        <td>2026122285</td>
                                        <td>Frontend Developer (Interactive Features & Functionality)</td>
                                        <td>
                                            Developed interactive permission
                                            selection controls, implemented
                                            Allow and Deny options, created
                                            permission validation, developed
                                            review submission functionality,
                                            and managed review history features.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* TECHNOLOGY CREDITS */}
                    <section
                        className="dppe-about-section"
                        id="credits"
                    >
                        <div className="dppe-eyebrow-badge">
                            TECHNOLOGY CREDITS
                        </div>

                        <h2>Built With</h2>

                        <p className="dppe-section-desc">
                            DPPE is developed using modern web technologies
                            to create an interactive and user-friendly experience.
                        </p>

                        <div className="dppe-credits-grid">

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">⚛️</div>
                                <h3>React</h3>
                                <p>Frontend Library</p>
                                <p>Version: 19.3.1</p>
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">📜</div>
                                <h3>React DOM</h3>
                                <p>React Rendering Library</p>
                                <p>Version: 19.3.1</p>
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">⚡</div>
                                <h3>Vite</h3>
                                <p>Build Tool & Development Server</p>
                                <p>Version: 8.4.0</p>
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">🎨</div>
                                <h3>Tailwind CSS</h3>
                                <p>CSS Framework</p>
                                <p>Version: 4.3.5</p>
                            </div>

                        </div>
                    </section>

                    {/* INDICATOR RULES */}
                    <section
                        className="dppe-about-section"
                        id="indicator-rules"
                    >
                        <div className="dppe-eyebrow-badge">
                            INDICATOR RULES
                        </div>

                        <h2>Understanding Risk Indicators</h2>

                        <p className="dppe-section-desc">
                            Each permission is assigned a risk level based
                            on the sensitivity of the information it can
                            access and its potential impact on user privacy.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            <div className="dppe-perm-guide-card">
                                <div className="dppe-pg-header">
                                    <h3>Low Risk</h3>
                                    <span className="dppe-pg-badge bg-low">
                                        Low
                                    </span>
                                </div>

                                <p className="dppe-pg-desc">
                                    Access with minimal impact on personal privacy.
                                </p>

                                <div className="dppe-pg-note">
                                    <span className="dppe-note-dot"></span>
                                    Limited access to non-sensitive information.
                                </div>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <div className="dppe-pg-header">
                                    <h3>Moderate Risk</h3>
                                    <span className="dppe-pg-badge bg-moderate">
                                        Moderate
                                    </span>
                                </div>

                                <p className="dppe-pg-desc">
                                    Access that may reveal certain device
                                    or personal information.
                                </p>

                                <div className="dppe-pg-note">
                                    <span className="dppe-note-dot"></span>
                                    Requires users to review why the access is needed.
                                </div>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <div className="dppe-pg-header">
                                    <h3>Elevated Risk</h3>
                                    <span className="dppe-pg-badge bg-elevated">
                                        Elevated
                                    </span>
                                </div>

                                <p className="dppe-pg-desc">
                                    Access that may expose sensitive
                                    personal information.
                                </p>

                                <div className="dppe-pg-note">
                                    <span className="dppe-note-dot"></span>
                                    Users should carefully evaluate the permission.
                                </div>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <div className="dppe-pg-header">
                                    <h3>High Risk</h3>
                                    <span className="dppe-pg-badge bg-high">
                                        High
                                    </span>
                                </div>

                                <p className="dppe-pg-desc">
                                    Access that may expose highly sensitive
                                    information or allow significant monitoring.
                                </p>

                                <div className="dppe-pg-note">
                                    <span className="dppe-note-dot"></span>
                                    Requires careful consideration before granting access.
                                </div>
                            </div>

                        </div>
                    </section>

                    {/* EXPOSURE WEIGHTS */}
                    <section
                        className="dppe-about-section"
                        id="exposure-weights"
                    >
                        <div className="dppe-eyebrow-badge">
                            EXPOSURE WEIGHTS
                        </div>

                        <h2>Understanding Exposure Weights</h2>

                        <p className="dppe-section-desc">
                            Each permission is assigned an exposure weight
                            based on its potential impact on user privacy.
                            Higher weights contribute more to the overall
                            exposure score.
                        </p>

                        <div className="dppe-team-table-wrapper">
                            <table className="dppe-team-table">
                                <thead>
                                    <tr>
                                        <th>Permission</th>
                                        <th>Exposure Weight</th>
                                        <th>Explanation</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {exposureWeights.map((item) => (
                                        <tr key={item.name}>
                                            <td>{item.name}</td>
                                            <td>{item.weight}</td>
                                            <td>{item.explanation}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="dppe-section-desc">
                            The maximum combined exposure weight is
                            10 points when all four permissions are requested.
                        </p>
                    </section>

                    {/* PERMISSION GUIDE */}
                    <section
                        className="dppe-about-section"
                        id="permission-guide"
                    >
                        <div className="dppe-eyebrow-badge">
                            PERMISSION GUIDE
                        </div>

                        <h2>Four Key Permission Types</h2>

                        <p className="dppe-section-desc">
                            Explore four important permissions that may
                            affect your privacy when using mobile applications.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            {permissionTypes.map((perm) => (
                                <div
                                    className="dppe-perm-guide-card"
                                    key={perm.name}
                                >
                                    <div className="dppe-pg-header">

                                        <div className="dppe-pg-icon">
                                            ⚙
                                        </div>

                                        <h3>{perm.name}</h3>

                                        <span
                                            className={`dppe-pg-badge bg-${perm.risk.toLowerCase()}`}
                                        >
                                            {perm.risk}
                                        </span>

                                    </div>

                                    <p className="dppe-pg-desc">
                                        {perm.desc}
                                    </p>

                                    <div className="dppe-pg-note">
                                        <span className="dppe-note-dot"></span>
                                        {' '}{perm.note}
                                    </div>
                                </div>
                            ))}

                        </div>
                    </section>

                    {/* REVIEW MANAGEMENT GUIDE */}
                    <section
                        className="dppe-about-section"
                        id="review-management"
                    >
                        <div className="dppe-eyebrow-badge">
                            REVIEW MANAGEMENT
                        </div>

                        <h2>Managing Your Reviews</h2>

                        <p className="dppe-section-desc">
                            DPPE allows users to save their progress,
                            submit completed permission reviews and
                            manage their saved reviews.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            <div className="dppe-perm-guide-card">
                                <h3>Draft State</h3>
                                <p className="dppe-pg-desc">
                                    Users can save their permission choices
                                    as a draft before completing the review.
                                    Drafts are stored in the browser's local
                                    storage and associated with the user's
                                    email and selected application. When
                                    users reopen the same application,
                                    they can continue from their previously
                                    saved decisions.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Saved State</h3>
                                <p className="dppe-pg-desc">
                                    Once all required permissions have been
                                    selected, users can click Save Review
                                    to submit their completed review.
                                    The saved review includes permission
                                    decisions, score and submission date.
                                    Users can access their submitted
                                    reviews through My Reviews.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Editing a Review</h3>
                                <p className="dppe-pg-desc">
                                    Users can edit an existing saved review
                                    by changing the Allow or Deny selections.
                                    After clicking Save Changes, the updated
                                    permission decisions and review score
                                    are saved.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Deleting a Review</h3>
                                <p className="dppe-pg-desc">
                                    Users can delete a saved review by
                                    selecting Delete and confirming
                                    the action. The review will be removed
                                    from their saved review list.
                                </p>
                            </div>

                            <div className="dppe-perm-guide-card">
                                <h3>Undo Delete</h3>
                                <p className="dppe-pg-desc">
                                    If a review is deleted accidentally,
                                    users can restore the recently deleted
                                    review by selecting the Undo option
                                    displayed after deletion.
                                </p>
                            </div>

                        </div>

                        <p className="dppe-section-desc">
                            Drafts are separate from submitted reviews.
                            Saving a completed review automatically removes
                            the corresponding draft for that application.
                        </p>
                    </section>

                </div>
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
            );
            }

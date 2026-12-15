
import { useEffect, useState } from 'react';

// FAQ Data
const faqs = [
    {
        q: "What is Digital Privacy Permission Explorer?",
        a: "It is a transparency platform that breaks down the permission requests behind everyday mobile apps into plain language, so you can understand what an app can access before you install it."
    },
    {
        q: "Are the applications on this site real?",
        a: "No. Every application and scenario shown here is fictional and created solely for demonstration and educational purposes."
    },
    {
        q: "How is the privacy risk level decided?",
        a: "Risk levels are determined based on the sensitivity of the information accessed and its potential impact on user privacy. Camera, Microphone and Location are classified as High, while Notification Access is classified as Elevated."
    },
    {
        q: "Why does an app ask for a permission it does not seem to use?",
        a: "Sometimes apps request permissions for features that are not obvious, or for background processes. If the link between the permission and the app's core function is unclear, it is usually a warning sign."
    },
    {
        q: "How should I decide whether to grant a permission?",
        a: "Ask yourself: Does this app need this permission to perform its core function? If not, deny it. Choose the narrowest option (e.g., 'Only while using the app') whenever possible."
    }
];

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

export default function About() {
    const [user, setUser] = useState(null);
    const [theme, setTheme] = useState('light');
    const [openFaq, setOpenFaq] = useState([]);

    useEffect(() => {
        // Set page title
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

        // Scroll to the requested section after the page loads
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

        // Wait until the page content is rendered
        const scrollTimer = setTimeout(scrollToSection, 150);

        // Also handle changes to the URL hash
        window.addEventListener('hashchange', scrollToSection);

        return () => {
            clearTimeout(scrollTimer);
            window.removeEventListener('hashchange', scrollToSection);
        };
    }, []);

    // Toggle FAQ answer
    const handleFaqToggle = (index) => {
        setOpenFaq((previous) =>
            previous.includes(index)
                ? previous.filter((item) => item !== index)
                : [...previous, index]
        );
    };

    // Toggle light and dark theme
    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';

        setTheme(newTheme);
        localStorage.setItem('dppe_theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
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
                                onClick={() => {
                                    localStorage.removeItem('dppe_user');
                                    setUser(null);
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
                                    Breaks every scenario into its four
                                    permission requests, explains what
                                    each one allows, assigns a privacy
                                    risk level, and shows the review
                                    status of the application.
                                </p>
                            </div>

                            <div className="dppe-info-box">
                                <h3>✖ What it does not do</h3>

                                <p>
                                    It does not scan your device, store
                                    your installed apps or read your
                                    accounts. Every application listed
                                    here is fictional and written for
                                    demonstration purposes only.
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* TEAM MEMBERS & CONTRIBUTION LOG */}
                    <section className="dppe-about-section" id="team-members">
                        <div className="dppe-eyebrow-badge">
                            OUR TEAM
                        </div>

                        <h2>Meet the Team</h2>

                        <p className="dppe-section-desc">
                            The following table presents the student names, student IDs,
                            assigned roles, and individual contribution logs of each
                            team member involved in developing DPPE.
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
                                            Planned and coordinated project development,
                                            distributed tasks among team members, monitored
                                            project progress, developed frontend logic,
                                            and managed page routing and navigation.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>2</td>
                                        <td>Khidir Bin Suhaizad</td>
                                        <td>2026124549</td>
                                        <td>Application Logic & Functionality Developer</td>
                                        <td>
                                            Implemented localStorage functionality, developed
                                            data storage and retrieval functions, managed
                                            application information, and supported
                                            application functionality.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>3</td>
                                        <td>Nurin Karmila Binti Kamaruddin</td>
                                        <td>2026132507</td>
                                        <td>Frontend Developer & UI/UX Designer</td>
                                        <td>
                                            Designed the website interface and visual theme,
                                            developed the Home, About and Help sections,
                                            created shared navigation and footer components,
                                            and maintained consistent website styling and
                                            user experience.
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>4</td>
                                        <td>Nur Ain Zulaikha Binti Sazali</td>
                                        <td>2026122285</td>
                                        <td>Frontend Developer (Interactive Features & Functionality)</td>
                                        <td>
                                            Developed interactive permission selection
                                            controls, implemented Allow and Deny options,
                                            created permission validation, developed
                                            review submission functionality, and managed
                                            review history features.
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
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">📜</div>
                                <h3>JavaScript</h3>
                                <p>Programming Language</p>
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">⚡</div>
                                <h3>Vite</h3>
                                <p>Build Tool & Development Server</p>
                            </div>

                            <div className="dppe-credit-card">
                                <div className="dppe-credit-icon">🎨</div>
                                <h3>Tailwind CSS</h3>
                                <p>CSS Framework</p>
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
                            Each permission is assigned a risk level based on
                            the sensitivity of the information it can access
                            and its potential impact on user privacy.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            {/* LOW RISK */}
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

                            {/* MODERATE RISK */}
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

                            {/* ELEVATED RISK */}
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

                            {/* HIGH RISK */}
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
                            Explore four important permissions that may affect
                            your privacy when using mobile applications.
                        </p>

                        <div className="dppe-permission-guide-grid">

                            {permissionTypes.map((perm, idx) => (
                                <div
                                    className="dppe-perm-guide-card"
                                    key={idx}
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

                    {/* FREQUENTLY ASKED QUESTIONS */}
                    <section
                        className="dppe-about-section"
                        id="faq"
                        style={{
                            maxWidth: '800px',
                            margin: '0 auto'
                        }}
                    >

                        <div className="dppe-eyebrow-badge">
                            HELP CENTRE
                        </div>

                        <h2>Frequently Asked Questions</h2>

                        <div className="dppe-faq-list">

                            {faqs.map((faq, index) => {
                                const isOpen = openFaq.includes(index);

                                return (
                                    <div
                                        className="dppe-faq-item"
                                        key={index}
                                    >

                                        <button
                                            type="button"
                                            className="dppe-faq-question"
                                            onClick={() => handleFaqToggle(index)}
                                            aria-expanded={isOpen}
                                            style={{
                                                width: '100%',
                                                textAlign: 'left',
                                                cursor: 'pointer',
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'inherit',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '12px'
                                            }}
                                        >
                                            <span>
                                                <strong>
                                                    {String(index + 1).padStart(2, '0')}.
                                                </strong>
                                                {' '}{faq.q}
                                            </span>

                                            <span>
                                                {isOpen ? '−' : '+'}
                                            </span>
                                        </button>

                                        {isOpen && (
                                            <div
                                                className="dppe-faq-answer open"
                                                style={{
                                                    display: 'block',
                                                    maxHeight: 'none',
                                                    height: 'auto',
                                                    opacity: 1,
                                                    overflow: 'visible',
                                                    padding: '0 18px 18px 18px'
                                                }}
                                            >
                                                <p>{faq.a}</p>
                                            </div>
                                        )}

                                    </div>
                                );
                            })}

                        </div>
                    </section>

                </div>
            </main>

            {/* FOOTER */}
            <footer className="dppe-footer">
                <div className="dppe-footer-inner">

                    {/* Column 1: Brand & Description */}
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

                    {/* Column 2: Explore */}
                    <div className="dppe-footer-links">
                        <strong>EXPLORE</strong>
                        <a href="/">Home</a>
                        <a href="/apps">Scenario directory</a>
                        <a href="/my-reviews">My reviews</a>
                    </div>

                    {/* Column 3: Learn */}
                    <div className="dppe-footer-links">
                        <strong>LEARN</strong>

                        <a href="/about">
                            About the project
                        </a>

                        <a href="/about#permission-guide">
                            Permission guide
                        </a>

                        <a href="/about#faq">
                            FAQs
                        </a>
                    </div>

                    {/* Column 4: Risk Levels */}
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

                {/* Bottom Section */}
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

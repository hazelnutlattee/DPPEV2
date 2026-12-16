import { useState, useEffect } from 'react';
import { scenarios } from '../data/scenarios';

// CSS (internal CSS)
const css = `
    body {
        background-color: #f0f0f0;
        font-family: 'Segoe UI', sans-serif;
    }
    h1 {
        text-align: center;
        font-size: 32px;
        font-weight: bold;
        margin: 20px 20px 8px 20px;
    }
    .page-subtitle {
        text-align: center;
        font-size: 15px;
        width: 60%;
        margin: 0 auto 20px auto;
        padding: 0 15px;
    }
    .filters {
        text-align: center;
        margin: 20px auto;
    }
    .filters input, .filters select {
        padding: 10px;
        margin: 5px;
        background-color: white;
        color: black;
        border: 1px solid #ccc;
        border-radius: 5px;
    }
    .filters input:focus, .filters select:focus {
        border: 1px solid blue;
    }
    .result-count {
        text-align: center;
        margin: 10px auto;
        font-weight: bold;
    }
    .card-list {
        width: 1320px;
        margin: 0 auto;
        padding: 20px;
        overflow: hidden;
    }
    .card {
        float: left;
        width: 300px;
        height: 340px;
        margin: 10px;
        padding: 20px;
        text-align: left;
        background-color: white;
        color: black;
        border-radius: 5px;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
    }
    .card h4 {
        color: darkblue;
        font-size: 20px;
        font-weight: bold;
    }
    .card p {
        margin: 10px 0;
    }
    .badge {
        padding: 3px 10px;
        background-color: gray;
        color: white;
        border-radius: 3px;
    }
    .btn {
        display: inline-block;
        padding: 10px 20px;
        background-color: green;
        border: none;
        border-radius: 3px;
        cursor: pointer;
    }
    .filters .btn, .card .btn {
        color: white;
    }
    .card.reviewed-card .badge {
    background-color: #22c55e;
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    }
    .card.draft-card .badge {
    background-color: #facc15;
    color: #713f12;
    padding: 5px 10px;
    border-radius: 5px;
}
`;

// Nk ambik required permission yang recommended dalam untuk app tu, return array of names
function getNeeded(app) {
    let names = [];

    for (let i = 0; i < app.requested.length; i++) {
        if (app.requested[i].recommended) {
            names.push(app.requested[i].permission);
        }
    }

    return names;
}

export default function Scenarios() {
    const [user, setUser] = useState(null);
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        document.title = 'Scenario Directory';

        // Check current login status
        const savedUser = localStorage.getItem('dppe_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem('dppe_user');
                setUser(null);
            }
        } else {
            setUser(null);
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('dppe_theme') || 'light';
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
        setReviewedApps(getReviewedApps());
        setDraftApps(getDraftApps());
    }, []);

    const handleThemeToggle = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('dppe_theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    // Store the values selected by the user
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All categories');
    const [permission, setPermission] = useState('All permissions');
    const [reviewFilter, setReviewFilter] = useState('All statuses');
    const [sortBy, setSortBy] = useState('name');

    // Read the reviewed apps from localStorage
    function getReviewedApps() {
    let list = [];

        try {
            const savedUser = JSON.parse(
                localStorage.getItem('dppe_user') || 'null'
            );

            if (!savedUser || !savedUser.email) return list;

            const userKey = savedUser.email.toLowerCase();

            for (let i = 0; i < scenarios.length; i++) {
                let saved = localStorage.getItem(
                    `reviewed_${userKey}_${scenarios[i].id}`
                );

                if (saved === 'yes') {
                    list.push(String(scenarios[i].id));
                }
            }
        } catch {
            return [];
        }

        return list;
    }
        const [reviewedApps, setReviewedApps] = useState([]);
        const [draftApps, setDraftApps] = useState([]);

        function getDraftApps() {
            try {
            const savedUser = JSON.parse(
                localStorage.getItem('dppe_user') || 'null'
            );

            if (!savedUser || !savedUser.email) return [];

            const userEmail = savedUser.email.toLowerCase();
            const drafts = JSON.parse(
                localStorage.getItem('pw_drafts') || '[]'
            );

            return drafts
                .filter(draft => draft.userEmail === userEmail)
                .map(draft => String(draft.appId));
        } catch {
            return [];
            }
        }

        function getStatus(id) {
            const appId = String(id);

            if (reviewedApps.includes(appId)) {
                return 'Reviewed';
            }

            if (draftApps.includes(appId)) {
                return 'Draft';
            }

            return 'Not Reviewed';
        }

    // Reset filter
    function clearFilters() {
        setSearch('');
        setCategory('All categories');
        setPermission('All permissions');
        setReviewFilter('All statuses');
        setSortBy('name');
    }

    // Filter the apps
    let results = [];

    for (let i = 0; i < scenarios.length; i++) {
        let app = scenarios[i];
        let ok = true;

        // Search name, description, category and permissions
        let text = app.name + ' ' + app.description + ' ' + app.category + ' ' + getNeeded(app).join(' ');
        if (search !== '' && !text.toLowerCase().includes(search.toLowerCase())) {
            ok = false;
        }

        if (category !== 'All categories' && app.category !== category) {
            ok = false;
        }

        if (permission !== 'All permissions' && !getNeeded(app).includes(permission)) {
            ok = false;
        }

        if (reviewFilter !== 'All statuses' && getStatus(app.id) !== reviewFilter) {
            ok = false;
        }

        if (ok) {
            results.push(app);
        }
    }

    // Tuka risk jadi nombor untuk senang compare
    function getRiskNumber(risk) {
        if (risk === 'Low') {
            return 1;
        } else if (risk === 'Moderate') {
            return 2;
        } else {
            return 3;
        }
    }

    // Sort the apps
    for (let i = 0; i < results.length; i++) {
        for (let j = i + 1; j < results.length; j++) {
            let swap = false;

            if (sortBy === 'name' && results[j].name < results[i].name) {
                swap = true;
            }

            if (sortBy === 'riskLow' && getRiskNumber(results[j].risk) < getRiskNumber(results[i].risk)) {
                swap = true;
            }

            if (sortBy === 'riskHigh' && getRiskNumber(results[j].risk) > getRiskNumber(results[i].risk)) {
                swap = true;
            }

            if (swap) {
                let temp = results[i];
                results[i] = results[j];
                results[j] = temp;
            }
        }
    }

    // Setiap loop buat satu card untuk satu app
    let cards = [];

    for (let i = 0; i < results.length; i++) {
        let app = results[i];

        cards.push(
            <div
                className={`card ${
                            getStatus(app.id) === 'Reviewed'
                                ? 'reviewed-card'
                                : getStatus(app.id) === 'Draft'
                                ? 'draft-card'
                                : ''
                        }`}
                key={app.id}>
                <h4>{app.name}</h4>
                <p>{app.description}</p>
                <p>Category: {app.category}</p>
                <p>Needs: {getNeeded(app).join(', ')}</p>
                <p>Risk: {app.risk}</p>
                <p>
                    Status: <span className="badge">{getStatus(app.id)}</span>
                </p>
                <a href={'/scenario-details/' + app.id} className="dppe-button">See More</a>
            </div>
        );
    }

    return (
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

            <style>{css}</style>
            <h1>Scenario Directory</h1>
            <p className="page-subtitle">
                Pick from 12 simulated campus apps to see what permissions they ask for, why they need them, and what breaks if you say no.
            </p>

            {/* Filters */}
            <div className="filters">
                <input
                    type="text"
                    placeholder="Name, category, or permission"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>All categories</option>
                    <option>Learning</option>
                    <option>Campus Services</option>
                    <option>Social Activities</option>
                </select>

                <select value={permission} onChange={(e) => setPermission(e.target.value)}>
                    <option>All permissions</option>
                    <option>Camera</option>
                    <option>Microphone</option>
                    <option>Location</option>
                    <option>Notifications</option>
                </select>

                <select value={reviewFilter} onChange={(e) => setReviewFilter(e.target.value)}>
                    <option>All statuses</option>
                    <option>Reviewed</option>
                    <option>Draft</option>
                    <option>Not Reviewed</option>
                </select>

                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="name">Sort: A to Z</option>
                    <option value="riskLow">Sort: Risk (Low to High)</option>
                    <option value="riskHigh">Sort: Risk (High to Low)</option>
                </select>

                <button className="dppe-button" onClick={clearFilters}>Clear filters</button>
            </div>

            <p className="result-count">
                Showing {results.length} of {scenarios.length} scenarios
            </p>

            {results.length === 0 && <p className="result-count">No apps found.</p>}

            {/* Display cards */}
            <div className="card-list">{cards}</div>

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

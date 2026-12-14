
import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import AboutHelp from './pages/AboutHelp';
import Dashboard from './pages/Dashboard';
import ScenarioDetail from './pages/Scenario-details';
import Apps from './pages/apps';
import PermissionWorkbench from './pages/permission-workbench';
import MyReviews from './pages/my-reviews';

function App() {
    const path = window.location.pathname;

    // Check current login status
    let user = null;

    try {
        user = JSON.parse(localStorage.getItem('dppe_user'));
    } catch {
        user = null;
    }

    if (path === '/login') {
        return <Login />;
    }

    if (path === '/register') {
        return <Register />;
    }

    if (path === '/about') {
        return <AboutHelp />;
    }

    if (path.startsWith('/scenario-details/')) {
        const id = path.split('/')[2];
        return <ScenarioDetail id={id} />;
    }

    if (path === '/apps') {
        return <Apps />;
    }

    // Protect Permission Workbench
    if (path === '/permission-workbench') {
        if (!user || !user.email) {
            window.location.replace('/login');
            return null;
        }

        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');

        return <PermissionWorkbench id={id} />;
    }

    if (path === '/my-reviews') {
        return <MyReviews />;
    }

    if (path === '/dashboard') {
        return <Dashboard />;
    }

    return <Home />;
}

export default App;

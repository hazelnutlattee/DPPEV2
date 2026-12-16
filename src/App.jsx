
import Home from './pages/home';
import AboutHelp from './pages/AboutHelp';
import ScenarioDetail from './pages/Scenario-details';
import Apps from './pages/apps';
import PermissionWorkbench from './pages/permission-workbench';
import MyReviews from './pages/my-reviews';

function App() {
    const path = window.location.pathname;

    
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

    // Permission Workbench - No login required
    if (path === '/permission-workbench') {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');

        return <PermissionWorkbench id={id} />;
    }

    if (path === '/my-reviews') {
        return <MyReviews />;
    }

    return <Home />;
}

export default App;

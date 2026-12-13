import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import AboutHelp from './pages/AboutHelp';
import ScenarioDetail from './pages/Scenario-details';
import Apps from './pages/apps';

function App() {
    const path = window.location.pathname;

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

    return <Home />;
}

export default App;
import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import AboutHelp from './pages/AboutHelp';
import ScenarioDetail from './pages/Scenario-details';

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

    return <Home />;
}

export default App;
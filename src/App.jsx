import Home from './pages/home';
import Login from './pages/Login';
import Register from './pages/Register';
import AboutHelp from './pages/AboutHelp';
import Dashboard from './pages/Dashboard';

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

    if (path ==='/dashboard') {
        return <Dashboard />;
    }

    return <Home />;
}

export default App;
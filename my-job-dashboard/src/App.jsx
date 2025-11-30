import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import LoginPage from './pages/LoginPage';
import ProfileDetails from './pages/ProfileDetails';
import Toast from './components/Toast';
import './App.css';

// Optional: simple auth check (you can replace with real auth later)
const isAuthenticated = () => {
  return localStorage.getItem("loggedIn") === "true";
};

function App() {
  return (
    <Router>
      <Toast />
      <Routes>

        {/* Default redirects to Login */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* Register */}
        <Route path="/register" element={<Register />} />

        {/* Dashboard (Protected Route) */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated() ? <Dashboard /> : <Navigate to="/login" />
          }
        />

        {/* Profile Page (Protected) */}
        <Route
          path="/profile/:id"
          element={
            isAuthenticated() ? <ProfileDetails /> : <Navigate to="/login" />
          }
        />

      </Routes>
    </Router>
  );
}

export default App;

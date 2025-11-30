import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Loginpage.css";

const Loginpage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Registration states
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const navigate = useNavigate();

  // LOGIN HANDLER
  const handleLogin = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(
      (u) => u.email === username && u.password === password
    );

    if (user) {
      localStorage.setItem("loggedIn", "true");
      navigate("/dashboard");
    } else {
      alert("Invalid credentials. Please register if you don't have an account.");
    }
  };

  // REGISTER HANDLER
  const handleRegister = (e) => {
    e.preventDefault();

    const nameCheck = /^[A-Za-z\s]+$/;
    const gmailCheck = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!nameCheck.test(regUsername)) {
      alert("Username must contain only letters.");
      return;
    }

    if (!gmailCheck.test(regEmail)) {
      alert("Enter a valid Gmail address.");
      return;
    }

    if (regPassword.length < 5) {
      alert("Password must be at least 5 characters long.");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    users.push({
      username: regUsername,
      email: regEmail,
      password: regPassword,
    });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful! You can now log in.");

    setRegUsername("");
    setRegEmail("");
    setRegPassword("");
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* LOGIN CARD */}
        <div className="login-card">
          <h2 className="login-title">Login</h2>
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="login-btn" type="submit">
              Log In
            </button>
          </form>
        </div>

        {/* DIVIDER */}
        <div className="divider"></div>

        {/* REGISTER CARD */}
        <div className="register-card">
          <h2 className="register-title">Create New Account</h2>
          <form onSubmit={handleRegister} className="login-form">
            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Only letters allowed"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Email (Gmail only)</label>
              <input
                type="email"
                placeholder="Enter your Gmail"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Min 5 characters"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <button className="login-btn register-btn" type="submit">
              Register
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Loginpage;

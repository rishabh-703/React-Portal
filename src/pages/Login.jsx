import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Login.css";

// Predefined users per AC2. Display Name isn't validated ("Any name"),
// so we derive a friendly display name from the username.
const USERS = [
  { username: "admin", password: "admin123", role: "admin" },
  { username: "dev1", password: "dev123", role: "developer" },
  { username: "dev2", password: "dev123", role: "developer" },
];

function toDisplayName(username) {
  return username.charAt(0).toUpperCase() + username.slice(1);
}

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const match = USERS.find(
      (u) => u.username === username && u.password === password
    );

    if (!match) {
      setError("Invalid username or password");
      return;
    }

    setError("");
    login({
      username: match.username,
      role: match.role,
      displayName: toDisplayName(match.username),
    });

    navigate(match.role === "admin" ? "/admin" : "/developer");
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Experience Intelligence</h1>
        <p>Sign in to continue</p>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit">Sign In</button>
      </form>
    </div>
  );
}

export default Login;

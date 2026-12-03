
import React, { useState, FormEvent } from "react";
import BankingChatbot from "./BankingChatbot";
import "./Login.css";

interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
}

const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
    console.log('username: ', username)
      const response = await  fetch("http://localhost:6001/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
      headers: {
        "Access-Control-Allow-Origin": `*`, // access control header
        "Content-Type": "application/json"
      },
      credentials: "include" // send cookies if needed
    });


      const data: LoginResponse = await response.json();

      console.log('Login response: ', data)
      localStorage.setItem("token", data.token)

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid username or password.");
        return;
      }

      // Authentication successful
      setIsAuthenticated(true);

      // Clear password from component state
      setPassword("");

    } catch (err) {
      console.error("Authentication error:", err);
      setError(
        "Unable to connect to authentication server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Render Banking Chatbot after successful authentication
  if (isAuthenticated) {
    return <BankingChatbot />;
  }

  return (
    <div className="login-container">
      <div className="login-card">

        <h2>Banking Chatbot Login</h2>

        <p>Please enter your credentials to continue.</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>

          <div className="form-group">
            <label htmlFor="username">Username</label>

            <input
              type="text"
              id="username"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              type="password"
              id="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Login"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Login;

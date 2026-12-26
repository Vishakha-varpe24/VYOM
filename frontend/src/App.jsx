
import { useState } from "react";
import LoginPage from "./components/LoginPage";
import Dashboard from "./pages/Dashboard";
import "./App.css";

export default function App() {
  const [admin, setAdmin] = useState(null);

  function handleLogin(adminData) {
    setAdmin(adminData);
  }

  function handleLogout() {
    setAdmin(null);
  }

  if (admin) {
    return (
      <Dashboard
        admin={admin}
        onLogout={handleLogout}
      />
    );
  }

  return <LoginPage onLogin={handleLogin} />;
}

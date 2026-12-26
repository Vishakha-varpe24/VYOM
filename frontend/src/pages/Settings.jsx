
import { useEffect, useState } from "react";
import {
  Activity,
  Database,
  Radio,
  ShieldCheck,
  Info,
} from "lucide-react";
import "./Settings.css";

const API = "http://127.0.0.1:8000";

export default function Settings() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch(`${API}/api/health`);
        if (!response.ok) throw new Error("Backend status unavailable");
        setStatus(await response.json());
        setError("");
      } catch {
        setError("Backend is not reachable. Check FastAPI.");
      }
    }

    loadStatus();
  }, []);

  return (
    <div className="settings-page">
      <header className="settings-header">
        <span>VYOM / CONFIGURATION</span>
        <h2>System Settings</h2>
        <p>System status and project configuration information.</p>
      </header>

      {error && <div className="settings-error">{error}</div>}

      <section className="settings-grid">
        <article className="settings-card">
          <Activity />
          <h3>Backend API</h3>
          <strong>{status ? status.status : error ? "Offline" : "Checking..."}</strong>
          <p>FastAPI service status</p>
        </article>

        <article className="settings-card">
          <Database />
          <h3>Database</h3>
          <strong>
            {status
              ? status.database_connected
                ? "Connected"
                : "Disconnected"
              : "Checking..."}
          </strong>
          <p>MongoDB connection status</p>
        </article>

        <article className="settings-card">
          <Radio />
          <h3>Hardware</h3>
          <strong>
            {status?.hardware_connected ? "Connected" : "Demo Mode"}
          </strong>
          <p>Physical sensors are not connected yet.</p>
        </article>

        <article className="settings-card">
          <ShieldCheck />
          <h3>Risk Assessment</h3>
          <strong>Prototype Rules</strong>
          <p>Threshold-based hazard assessment.</p>
        </article>
      </section>

      <section className="settings-card settings-info">
        <Info />
        <div>
          <h3>About VYOM</h3>
          <p>AI-Based Multi-Hazard Environmental Early Warning System Using IoT.</p>
          <p>Sensor readings are currently demo/manual-test data. This prototype is not an official disaster warning system.</p>
        </div>
      </section>
    </div>
  );
}

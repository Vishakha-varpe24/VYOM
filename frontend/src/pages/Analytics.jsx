
import { useEffect, useState } from "react";
import {
  Activity,
  Thermometer,
  Droplets,
  Waves,
  ShieldAlert,
  Database,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import "./Analytics.css";

const API = "http://127.0.0.1:8000";

export default function Analytics() {
  const [readings, setReadings] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [sensorRes, hazardRes] = await Promise.all([
          fetch(`${API}/api/sensors/history?limit=100`),
          fetch(`${API}/api/hazards/history?limit=100`),
        ]);

        if (!sensorRes.ok || !hazardRes.ok) {
          throw new Error("Unable to load analytics data.");
        }

        const sensorData = await sensorRes.json();
        const hazardData = await hazardRes.json();

        setReadings(
          Array.isArray(sensorData.readings) ? sensorData.readings : []
        );
        setAssessments(
          Array.isArray(hazardData.assessments)
            ? hazardData.assessments
            : []
        );
        setError("");
      } catch (err) {
        setError(err.message || "Could not connect to the backend.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const chartData = [...readings]
    .reverse()
    .filter(
      (r) =>
        Number.isFinite(Number(r.temperature)) &&
        Number.isFinite(Number(r.water_level)) &&
        r.temperature !== null &&
        r.water_level !== null
    )
    .map((r, i) => ({
      record: i + 1,
      temperature: Number(r.temperature),
      waterLevel: Number(r.water_level),
    }));

  const riskCount = (level) =>
    assessments.filter(
      (item) => item.risk_level?.toLowerCase() === level.toLowerCase()
    ).length;

  const latest = readings[0];

  const stats = [
    {
      label: "Saved Sensor Records",
      value: readings.length,
      icon: Database,
    },
    {
      label: "Total Assessments",
      value: assessments.length,
      icon: Activity,
    },
    {
  label: "Low Risks",
  value: riskCount("Low"),
  icon: ShieldAlert,
},
    {
      label: "Moderate Risks",
      value: riskCount("Moderate"),
      icon: ShieldAlert,
    },
    
    {
      label: "High Risks",
      value: riskCount("High"),
      icon: ShieldAlert,
    },
  ];

  if (loading) {
    return <div className="analytics-page"><p>Loading analytics...</p></div>;
  }

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div>
          <span className="analytics-eyebrow">VYOM / DATA INSIGHTS</span>
          <h2>Environmental Analytics</h2>
          <p>Summary of saved sensor readings and hazard assessments.</p>
        </div>
        <span className="analytics-mode">DATABASE HISTORY</span>
      </header>

      {error && <div className="analytics-error">{error}</div>}

      <section className="analytics-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <article className="analytics-stat-card" key={label}>
            <div className="analytics-stat-icon"><Icon size={21} /></div>
            <p>{label}</p>
            <h3>{value}</h3>
          </article>
        ))}
      </section>

      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Sensor Trends</h3>
            <p>Temperature and water level from saved records</p>
          </div>
          <Activity size={20} />
        </div>

        {chartData.length === 0 ? (
          <p>No sensor history available.</p>
        ) : (
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="record" />
                <YAxis yAxisId="temperature" />
                <YAxis yAxisId="water" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="temperature"
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature (°C)"
                  stroke="#42d6c5"
                  connectNulls
                />
                <Line
                  yAxisId="water"
                  type="monotone"
                  dataKey="waterLevel"
                  name="Water Level (cm)"
                  stroke="#72b5ff"
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Hazard Distribution</h3>
            <p>Saved assessments grouped by risk level</p>
          </div>
          <ShieldAlert size={20} />
        </div>

        <div className="analytics-risk-grid">
          <article>
            <span>Low Risk</span>
            <strong>{riskCount("Low")}</strong>
          </article>
          <article>
            <span>Moderate Risk</span>
            <strong>{riskCount("Moderate")}</strong>
          </article>
          <article>
            <span>High Risk</span>
            <strong>{riskCount("High")}</strong>
          </article>
        </div>
      </section>

      <section className="analytics-panel">
        <h3>Data Information</h3>
        <p>
          {latest
            ? "Sensor statistics are based on saved database records."
            : "No sensor records have been saved yet."}
        </p>
        <p>
          Physical sensors are not connected yet. These analytics reflect
          saved prototype/demo records, not real-time disaster predictions.
        </p>
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import LiveMonitoring from "./LiveMonitoring";
import Analytics from "./Analytics";
import SettingsPage from "./Settings";
import Alerts from "./Alerts";
import HazardAssessment from "./HazardAssessment";
import {
  Activity,
  Bell,
  CheckCircle2,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  Cloud,
  Database,
  Droplets,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Thermometer,
  Waves,
  X,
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

import {
  demoSensors,
  demoChartData,
  demoAlerts,
} from "../data/demoData";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Live Monitoring", icon: Activity },
  { label: "Hazard Assessment", icon: ShieldAlert },
  { label: "Alerts", icon: Bell },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Settings", icon: Settings },
];

const sensorIcons = {
  temperature: Thermometer,
  humidity: Droplets,
  water: Waves,
  soil: Sprout,
  pressure: Gauge,
  vibration: Activity,
};

export default function Dashboard({ onLogout, admin }) {

  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);

  const adminName = admin?.name || "Administrator";
  const adminEmail = admin?.email || "";
  const adminRole = admin?.role || "administrator";
  const adminInitial = adminName.charAt(0).toUpperCase();

  function navigate(label) {
    setActivePage(label);
    setSidebarOpen(false);
  }
  
useEffect(() => {
  const loadAlertCount = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/hazards/history?limit=100"
      );

      if (!response.ok) return;

      const data = await response.json();
      setAlertCount(data.count ?? 0);
    } catch (error) {
      console.error("Could not load alert count:", error);
    }
  };

  loadAlertCount();

  const handleAssessmentUpdate = () => {
    loadAlertCount();
  };

  window.addEventListener(
    "vyom-assessment-updated",
    handleAssessmentUpdate
  );

  return () => {
    window.removeEventListener(
      "vyom-assessment-updated",
      handleAssessmentUpdate
    );
  };
}, []);

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="dashboard-brand">     
<img
  src="/images/vyom-logo.png"
  alt="VYOM Environmental Intelligence"
  className="dashboard-logo"
/>

          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="dashboard-nav">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`dashboard-nav-item ${
                activePage === label ? "selected" : ""
              }`}
              onClick={() => navigate(label)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Alerts" && (
  <span className="nav-count">{alertCount}</span>
)}
            </button>
          ))}
        </nav>

        <div className="sidebar-status">
          <div className="status-header">
            <Radio size={17} />
            <span>System status</span>
          </div>
          <strong>Demo mode</strong>
          <p>Hardware not connected</p>
          <div className="sidebar-status-line" />
        </div>
        <div className="sidebar-profile">
        <div className="profile-avatar">
          {adminInitial}
        </div>

        <div className="profile-details">
        <strong>{adminName}</strong>
        <span>{adminEmail}</span>
        </div>
          <button
            className="logout-icon"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-title-group">
            <button
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="dashboard-breadcrumb">VYOM / Monitoring</p>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="dashboard-top-actions">
            <span className="demo-chip">
              <span className="demo-dot" />
              DEMO DATA
            </span>
            <button
              className="top-icon-button"
              title="Demo information"
              onClick={() =>
                window.alert("This dashboard currently displays sample data only.")
              }
            >
              <CircleHelp size={19} />
            </button>
            
<button
  className="top-admin"
  type="button"
  onClick={() => navigate("Profile")}
  aria-label="Open administrator profile"
>
  <div className="top-avatar">{adminInitial}</div>
  <span>{adminName}</span>
  <ChevronDown size={15} />
</button>
          </div>
        </header>

        {activePage === "Overview" ? (
          <Overview />
        ) : activePage === "Live Monitoring" ? (
          <LiveMonitoring />
          ) : activePage === "Hazard Assessment" ? (
          <HazardAssessment />
          
) : activePage === "Analytics" ? (
  <Analytics />
) : activePage === "Profile" ? (
  <section className="settings-card">
  <h2>Administrator Profile</h2>

  <p><strong>Name:</strong> {adminName}</p>
  <p><strong>Email:</strong> {adminEmail}</p>
  <p><strong>Role:</strong> {adminRole}</p>
  <p><strong>Account:</strong> Registered Administrator</p>
</section>
) : activePage === "Settings" ? (
  <SettingsPage />
) : activePage === "Alerts" ? (
  <Alerts />
) : (

          <section className="dashboard-placeholder">
            <div className="placeholder-icon">
              <ShieldCheck size={28} />
            </div>
            <h2>{activePage}</h2>
            <p>
              This section is planned for the VYOM prototype.
              Its functionality will be added in a later development step.
            </p>
            <span className="placeholder-tag">UNDER DEVELOPMENT</span>
            <button
              className="return-button"
              onClick={() => navigate("Overview")}
            >
              Back to Overview
            </button>
          </section>
        )}

        <footer className="dashboard-footer">
          <span>VYOM · Environmental Monitoring Prototype</span>
          <span>Frontend preview · Demo data only</span>
        </footer>
      </main>
    </div>
  );
}

function Overview() {
  const [recentAssessments, setRecentAssessments] = useState([]);
  const latestRisk = recentAssessments[0]?.risk_level ?? "Not evaluated";
  const [sensorData, setSensorData] = useState(null);
  const [health, setHealth] = useState(null);
  const [apiError, setApiError] = useState(false);
  const [historyData, setHistoryData] = useState([]);


  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        
const [
  sensorResponse,
  healthResponse,
  historyResponse,
  hazardHistoryResponse,
] = await Promise.all([
  fetch("http://127.0.0.1:8000/api/sensors"),
  fetch("http://127.0.0.1:8000/api/health"),
  fetch("http://127.0.0.1:8000/api/sensors/history?limit=20"),
  fetch("http://127.0.0.1:8000/api/hazards/history?limit=3"),
]);

if (
  !sensorResponse.ok ||
  !healthResponse.ok ||
  !historyResponse.ok ||
  !hazardHistoryResponse.ok
) {
  throw new Error("API request failed");
}

const sensors = await sensorResponse.json();
const status = await healthResponse.json();
const history = await historyResponse.json();
const hazardHistory = await hazardHistoryResponse.json();

setRecentAssessments(
  Array.isArray(hazardHistory.assessments)
    ? hazardHistory.assessments
    : []
);
        setSensorData(sensors);
        setHealth(status);
        setApiError(false);
      } catch (error) {
        console.error("Overview API error:", error);
        setApiError(true);
      }
    };

    fetchOverviewData();

    const interval = setInterval(fetchOverviewData, 10000);

    return () => clearInterval(interval);
  }, []);

  const overviewSensors = sensorData?.sensors
  ? [
      {
        id: "temperature",
        name: "Temperature",
        value: sensorData.sensors.temperature?.value ?? "--",
        unit: "°C",
        detail: "Sample reading from backend",
      },
      {
        id: "humidity",
        name: "Humidity",
        value: sensorData.sensors.humidity?.value ?? "--",
        unit: "%",
        detail: "Sample reading from backend",
      },
      {
        id: "water",
        name: "Water Level",
        value: sensorData.sensors.water_level?.value ?? "--",
        unit: "cm",
        detail: "Sample reading from backend",
      },
      {
        id: "soil",
        name: "Soil Moisture",
        value: sensorData.sensors.soil_moisture?.value ?? "--",
        unit: "%",
        detail: "Sample reading from backend",
      },
      {
        id: "vibration",
        name: "Vibration",
        value: sensorData.sensors.vibration?.value ?? "--",
        unit: "g",
        detail: "Sample reading from backend",
      },
      {
        id: "rain",
        name: "Rainfall",
        value: sensorData.sensors.rain_detected?.value
          ? "Rain detected"
          : "No rain",
        unit: "",
        detail: "Rain sensor status",
      },
    ]
  : demoSensors;
  
const historyChartData = [...historyData]
  .reverse()
  .filter(
    (reading) =>
      Number(reading.temperature) > 0 &&
      Number(reading.water_level) > 0
  )
  .map((reading) => ({
    time: new Date(reading.timestamp).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    temperature: reading.temperature,
    waterLevel: reading.water_level,
  }));


  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-eyebrow">ENVIRONMENTAL MONITORING</span>
          <h2>System Overview</h2>
          <p>
            Monitor environmental parameters and review sample system activity.
          </p>
        </div>
        <div className="welcome-emblem">
          <Waves size={37} />
        </div>
      </section>

      <section className="dashboard-notice">
        <div className="notice-icon">
          <Radio size={20} />
        </div>
        <div>
          <strong>Demonstration mode — no live hardware connected</strong>
          <p>
            The readings and charts below are illustrative values.
            No real sensor measurements or hazard predictions are being reported.
          </p>
        </div>
      </section>

      <div className="dashboard-section-heading">
        <div>
          <h3>Environmental Parameters</h3>
          <p>Sample sensor readings</p>
        </div>
        <span className="sample-label">SAMPLE VALUES</span>
      </div>

      <section className="dashboard-sensor-grid">
        {overviewSensors.map((sensor) => {
          const Icon = sensorIcons[sensor.id] || Activity;

          return (
            <article className="dashboard-sensor-card" key={sensor.id}>
              <div className="sensor-card-heading">
                <div className="dashboard-sensor-icon">
                  <Icon size={21} />
                </div>
                <span className="sensor-demo-tag">
  {sensorData ? (sensorData.mode === "demo" ? "DEMO" : "API") : "DEMO"}
</span>
              </div>
              <p className="dashboard-sensor-name">{sensor.name}</p>
              <div className="dashboard-sensor-value">
                <strong>{sensor.value}</strong>
                <span>{sensor.unit}</span>
              </div>
              <p className="dashboard-sensor-detail">{sensor.detail}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-summary-grid">
  <SummaryCard
    icon={ShieldCheck}
    title="Risk assessment"
    value={latestRisk}
    detail="Latest saved prototype assessment"
  />

  <SummaryCard
    icon={Database}
    title="Database"
    value={
      health?.database_connected ? "Connected" : "Disconnected"
    }
    detail={
      apiError ? "API unavailable" : "MongoDB Atlas status"
    }
  />

  <SummaryCard
    icon={Cloud}
    title="Backend API"
    value={
      health?.status === "healthy" ? "Connected" : "Disconnected"
    }
    detail={
      apiError ? "Unable to reach FastAPI" : "FastAPI · Port 8000"
    }
  />
</section>

      <section className="dashboard-content-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Environmental Trends</h3>
              <p>Illustrative values across sample intervals</p>
            </div>
            <span className="chart-badge">
  {historyChartData.length > 0 ? "DATABASE HISTORY" : "DEMO"}
</span>
          </div>

          <div className="chart-note">
            <span className="chart-key teal-key" />
            Temperature (°C)
            <span className="chart-key blue-key" />
            Water level (cm)
          </div>

          <div className="dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={historyChartData.length > 0 ? historyChartData : demoChartData}
                margin={{ top: 12, right: 12, left: -17, bottom: 0 }}
              >
                <CartesianGrid stroke="#24394c" strokeDasharray="3 3" />
                <XAxis
                  dataKey="time"
                  stroke="#8195a9"
                  tick={{ fontSize: 10 }}
                />
                <YAxis
                  yAxisId="temp"
                  stroke="#42d6c5"
                  tick={{ fontSize: 10 }}
                />
                <YAxis
                  yAxisId="water"
                  orientation="right"
                  stroke="#72b5ff"
                  tick={{ fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#102033",
                    border: "1px solid #294052",
                    borderRadius: 9,
                    fontSize: 11,
                    color: "#edf4fb",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line
                  yAxisId="temp"
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature"
                  stroke="#42d6c5"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#42d6c5" }}
                  activeDot={{ r: 7 }}
/>
                <Line
                  yAxisId="water"
                  type="monotone"
                  dataKey="waterLevel"
                  name="Water level"
                  stroke="#72b5ff"
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: "#72b5ff" }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest saved hazard assessments</p>
            </div>
            <Bell size={18} className="panel-muted-icon" />
          </div>

          
<div className="dashboard-alert-list">
  {recentAssessments.length === 0 ? (
    <p>No saved assessments yet.</p>
  ) : (
    recentAssessments.map((record) => (
      <div
        className="dashboard-alert-item"
        key={record._id}
      >
        <div
          className={`activity-indicator ${
            record.risk_level === "Low" ? "normal" : "warning"
          }`}
        >
          {record.risk_level === "Low" ? (
            <CheckCircle2 size={17} />
          ) : (
            <ShieldAlert size={17} />
          )}
        </div>

        <div className="dashboard-alert-copy">
          <strong>{record.risk_level} Prototype Risk</strong>
          <p>
            {Array.isArray(record.reasons)
              ? record.reasons.join(" ")
              : "Saved hazard assessment"}
          </p>
          <span>
            {record.timestamp
              ? new Date(record.timestamp).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Time unavailable"}
          </span>
        </div>
      </div>
    ))
  )}
</div>

        </div>
      </section>
    </>
  );
}

function SummaryCard({ icon: Icon, title, value, detail }) {
  return (
    <article className="dashboard-summary-card">
      <div className="summary-card-icon">
        <Icon size={21} />
      </div>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  );
}

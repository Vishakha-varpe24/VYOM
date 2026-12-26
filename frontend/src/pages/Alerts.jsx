import { useCallback, useEffect, useMemo, useState } from "react";import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Droplets,
  Filter,
  Info,
  Search,
  ShieldAlert,
  Sprout,
  Waves,
  X,
} from "lucide-react";
import "../App.css";


const severityStyles = {
  Critical: "alert-severity-critical",
  Warning: "alert-severity-warning",
  Info: "alert-severity-info",
};

export default function Alerts() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedAlert, setSelectedAlert] = useState(null);

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  
const loadAlerts = useCallback(async () => {
  setLoading(true);
  setApiError("");

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/hazards/history?limit=50"
    );

    if (!response.ok) {
      throw new Error("Could not load saved assessment history.");
    }

    const data = await response.json();
    const records = Array.isArray(data.assessments)
      ? data.assessments
      : [];

    const mappedAlerts = records.map((record) => {
      const readings = record.sensor_readings ?? {};
      const isHigh = record.risk_level === "High";
      const isModerate = record.risk_level === "Moderate";
      const timestamp = record.timestamp
        ? new Date(record.timestamp)
        : null;

      const validTime =
        timestamp && !Number.isNaN(timestamp.getTime());

      return {
        id: record._id ?? `${record.timestamp}-${record.risk_level}`,
        title: `${record.risk_level ?? "Unknown"} Prototype Risk`,
        category: "Saved hazard assessment",
        severity: isHigh
          ? "Critical"
          : isModerate
            ? "Warning"
            : "Info",
        sensor: "Environmental sensors",
        reading:
          `Temperature: ${readings.temperature ?? "--"} °C, ` +
          `Humidity: ${readings.humidity ?? "--"}%, ` +
          `Water level: ${readings.water_level ?? "--"} cm, ` +
          `Soil moisture: ${readings.soil_moisture ?? "--"}%, ` +
          `Vibration: ${readings.vibration ?? "--"} g, ` +
          `Rain: ${
            readings.rain_detected === true
              ? "Yes"
              : readings.rain_detected === false
                ? "No"
                : "Unknown"
          }`,
        reason: Array.isArray(record.reasons)
          ? record.reasons.join(" ")
          : "No assessment reason was recorded.",
        time: validTime
          ? timestamp.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Time unavailable",
        date: validTime
          ? timestamp.toLocaleDateString("en-IN")
          : "Saved assessment",
        icon: isHigh || isModerate ? AlertTriangle : CheckCircle2,
        precautions:
          isHigh || isModerate
            ? [
                "This is a prototype assessment, not an official warning.",
                "Check sensor readings and sensor installation.",
                "Verify conditions using reliable official sources.",
                "Follow local authorities' instructions in a real emergency.",
              ]
            : [
                "No configured prototype threshold was crossed.",
                "Continue checking sensor readings and calibration.",
                "A low result does not guarantee that conditions are safe.",
                "Follow official guidance if a real hazard is suspected.",
              ],
      };
    });

    setAlerts(mappedAlerts);
  } catch (error) {
    setAlerts([]);
    setApiError(
      error.message || "Unable to load saved assessments."
    );
  } finally {
    setLoading(false);
  }
}, []);

  
  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);
  useEffect(() => {
  const handleAssessmentUpdate = () => {
    loadAlerts();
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
}, [loadAlerts]);
  
  useEffect(() => {
  const handleAssessmentUpdate = () => {
    loadAlerts();
  };

  window.addEventListener(
    "storage",
    handleAssessmentUpdate
  );

  return () => {
    window.removeEventListener(
      "storage",
      handleAssessmentUpdate
    );
  };
}, [loadAlerts]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesFilter =
        filter === "All" || alert.severity === filter;

      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        alert.title.toLowerCase().includes(query) ||
        alert.sensor.toLowerCase().includes(query) ||
        alert.id.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
 }, [alerts, filter, search]);

  const counts = {
  All: alerts.length,
  Critical: alerts.filter((a) => a.severity === "Critical").length,
  Warning: alerts.filter((a) => a.severity === "Warning").length,
  Info: alerts.filter((a) => a.severity === "Info").length,
};

  return (
    <section className="alerts-page">
      <div className="alerts-page-heading">
        <div>
          <p className="dashboard-breadcrumb">VYOM / Monitoring / Alerts</p>
          <h1>Alerts & Precautions</h1>
          <p className="alerts-subtitle">
            Review sample alert conditions and recommended safety actions.
          </p>
        </div>

        <span className="demo-chip">
  <span className="demo-dot" />
  {loading
    ? "LOADING HISTORY"
    : apiError
      ? "API ERROR"
      : "SAVED ASSESSMENTS"}
</span>
      </div>

      <div className="alerts-demo-notice">
        <Info size={20} />
        <div>
          <strong>Prototype assessment — not an official warning</strong>
<p>
  Alerts are generated from the current backend sensor readings and
  prototype thresholds. They do not confirm or predict earthquakes,
  tsunamis, floods, or other natural disasters.
</p>
        </div>
      </div>

      <div className="alerts-stat-grid">
        <div className="alerts-stat-card">
          <span className="alerts-stat-icon">
            <Bell size={19} />
          </span>
          <p>Total sample alerts</p>
          <strong>{counts.All}</strong>
        </div>

        <div className="alerts-stat-card">
          <span className="alerts-stat-icon critical">
            <ShieldAlert size={19} />
          </span>
          <p>Critical examples</p>
          <strong>{counts.Critical}</strong>
        </div>

        <div className="alerts-stat-card">
          <span className="alerts-stat-icon warning">
            <AlertTriangle size={19} />
          </span>
          <p>Warning examples</p>
          <strong>{counts.Warning}</strong>
        </div>

        <div className="alerts-stat-card">
          <span className="alerts-stat-icon info">
            <Info size={19} />
          </span>
          <p>Informational</p>
          <strong>{counts.Info}</strong>
        </div>
      </div>

      <div className="alerts-toolbar">
        <div className="alerts-filter-group">
          <Filter size={16} className="alerts-toolbar-icon" />
          {["All", "Critical", "Warning", "Info"].map((item) => (
            <button
              key={item}
              type="button"
              className={`alerts-filter-button ${
                filter === item ? "active" : ""
              }`}
              onClick={() => setFilter(item)}
            >
              {item}
              <span>{counts[item]}</span>
            </button>
          ))}
        </div>

        <label className="alerts-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search alerts..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      <div className="alerts-list-heading">
        <div>
          <h2>Alert history</h2>
          <p>{filteredAlerts.length} current assessment record(s)</p>
        </div>
        <span className="sample-label">API ASSESSMENT</span>
      </div>

      {apiError && (
  <div className="alerts-demo-notice">
    <Info size={20} />
    <div>
      <strong>Unable to load backend assessment</strong>
      <p>{apiError}</p>
      <button type="button" onClick={loadAlerts}>
        Try again
      </button>
    </div>
  </div>
)}

{loading && (
  <p className="alerts-subtitle">Loading current assessment...</p>
)}

      <div className="alerts-list">
        {filteredAlerts.map((alert) => {
          const Icon = alert.icon;

          return (
            <article className="alerts-record" key={alert.id}>
              <div className={`alerts-record-icon ${severityStyles[alert.severity]}`}>
                <Icon size={21} />
              </div>

              <div className="alerts-record-content">
                <div className="alerts-record-top">
                  <div>
                    <h3>{alert.title}</h3>
                    <p>{alert.category}</p>
                  </div>

                  <span className={`alerts-severity ${severityStyles[alert.severity]}`}>
                    {alert.severity}
                  </span>
                </div>

                <p className="alerts-record-reason">{alert.reason}</p>

                <div className="alerts-record-meta">
                  <span>{alert.id}</span>
                  <span>
                    <Clock3 size={13} /> {alert.date}, {alert.time}
                  </span>
                  <span>{alert.sensor}</span>
                </div>

                <button
                  type="button"
                  className="alerts-details-button"
                  onClick={() => setSelectedAlert(alert)}
                >
                  View precautions
                  <ChevronDown size={15} />
                </button>
              </div>
            </article>
          );
        })}

        {filteredAlerts.length === 0 && (
          <div className="alerts-empty">
            <Search size={25} />
            <h3>No matching alerts</h3>
            <p>Try another filter or search term.</p>
            <button
              type="button"
              className="alerts-reset-button"
              onClick={() => {
                setFilter("All");
                setSearch("");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {selectedAlert && (
        <div
          className="alerts-modal-backdrop"
          onClick={() => setSelectedAlert(null)}
        >
          <section
            className="alerts-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="alerts-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="alerts-modal-heading">
              <div>
                <span className="sample-label">DEMO ALERT</span>
                <h2 id="alerts-modal-title">{selectedAlert.title}</h2>
                <p>{selectedAlert.id} · {selectedAlert.sensor}</p>
              </div>

              <button
                type="button"
                className="alerts-modal-close"
                aria-label="Close precautions"
                onClick={() => setSelectedAlert(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="alerts-modal-section">
              <h3>Detection reason</h3>
              <p>{selectedAlert.reason}</p>
              <p className="alerts-reading">
                {selectedAlert.reading}
              </p>
            </div>

            <div className="alerts-precautions">
              <h3>
                <ShieldAlert size={18} />
                Recommended precautions
              </h3>

              <ul>
                {selectedAlert.precautions.map((item, index) => (
                  <li key={item}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="alerts-modal-disclaimer">
              These are general demonstration recommendations, not an
              official emergency assessment. Follow local authorities'
              instructions in a real emergency.
            </p>

            <button
              type="button"
              className="alerts-modal-done"
              onClick={() => setSelectedAlert(null)}
            >
              Close details
            </button>
          </section>
        </div>
      )}
    </section>
  );
}

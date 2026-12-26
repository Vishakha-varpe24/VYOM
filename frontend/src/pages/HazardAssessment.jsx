import "./HazardAssessment.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ShieldAlert,
  RefreshCw,
  Droplets,
  Thermometer,
  Waves,
  Sprout,
  CloudRain,
  Activity,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function HazardAssessment() {
  const [assessment, setAssessment] = useState(null);
  const [sensorData, setSensorData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestInProgress = useRef(false);

  const assessRisk = useCallback(async () => {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setLoading(true);
    setError("");

    try {
      const sensorResponse = await fetch(`${API_URL}/api/sensors`);

      if (!sensorResponse.ok) {
        throw new Error("Could not fetch sensor readings.");
      }

      const responseData = await sensorResponse.json();
      const sensors = responseData.sensors;

      if (!sensors) {
        throw new Error("Sensor data format was not recognised.");
      }

      const readings = {
        temperature: Number(sensors.temperature?.value ?? 0),
        humidity: Number(sensors.humidity?.value ?? 0),
        water_level: Number(sensors.water_level?.value ?? 0),
        rain_detected: Boolean(sensors.rain_detected?.value),
        soil_moisture: Number(sensors.soil_moisture?.value ?? 0),
        vibration: Number(sensors.vibration?.value ?? 0),
      };

      setSensorData({
        ...readings,
        mode: responseData.mode ?? "unknown",
      });

      const assessmentResponse = await fetch(
        `${API_URL}/api/hazards/assessment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(readings),
        }
      );

      if (!assessmentResponse.ok) {
        throw new Error(
          "Assessment API failed. Check the backend endpoint."
        );
      }

      const result = await assessmentResponse.json();
setAssessment(result);

// Notify the Alerts page that a new assessment was saved
if (result.saved_to_database) {
  window.dispatchEvent(
    new Event("vyom-assessment-updated")
  );
}
    } catch (err) {
      setError(err.message || "Unable to assess the current readings.");
    } finally {
  requestInProgress.current = false;
  setLoading(false);
}
  }, []);

  useEffect(() => {
    assessRisk();
  }, [assessRisk]);

  const riskColor =
    assessment?.risk_level === "High"
      ? "#fb7185"
      : assessment?.risk_level === "Moderate"
        ? "#fbbf24"
        : "#42d6c5";

  const sensorCards = [
    {
      name: "Temperature",
      value: sensorData ? `${sensorData.temperature} °C` : "--",
      icon: Thermometer,
    },
    {
      name: "Water Level",
      value: sensorData ? `${sensorData.water_level} cm` : "--",
      icon: Waves,
    },
    {
      name: "Rain Sensor",
      value: sensorData
        ? sensorData.rain_detected
          ? "Rain detected"
          : "No rain"
        : "--",
      icon: CloudRain,
    },
    {
      name: "Soil Moisture",
      value: sensorData ? `${sensorData.soil_moisture}%` : "--",
      icon: Sprout,
    },
    {
      name: "Vibration",
      value: sensorData ? `${sensorData.vibration} g` : "--",
      icon: Activity,
    },
    {
      name: "Humidity",
      value: sensorData ? `${sensorData.humidity}%` : "--",
      icon: Droplets,
    },
  ];

  return (
    <div className="hazard-page">
      <section className="hazard-header">
        <div>
          <span className="hazard-eyebrow">VYOM / SAFETY ANALYSIS</span>
          <h2>Hazard Assessment</h2>
          <p>
            Review sensor readings and prototype rule-based risk assessment.
          </p>
        </div>

        <button
          className="hazard-refresh"
          onClick={assessRisk}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Checking..." : "Refresh assessment"}
        </button>
      </section>

      <section className="hazard-disclaimer">
        <AlertTriangle size={20} />
        <div>
          <strong>Prototype assessment only</strong>
          <p>
            This uses example thresholds, not validated disaster-warning
            limits. It cannot predict earthquakes or tsunamis.
          </p>
        </div>
      </section>

      {error && (
        <section className="hazard-error">
          <strong>Unable to load assessment</strong>
          <p>{error}</p>
          <p>
            Check that FastAPI is running and the assessment endpoint has
            been added to main.py.
          </p>
          <button onClick={assessRisk}>Try again</button>
        </section>
      )}

      <section className="hazard-risk-card">
        <div className="hazard-risk-icon">
          <ShieldAlert size={28} />
        </div>

        <div className="hazard-risk-content">
          <span>OVERALL PROTOTYPE RISK LEVEL</span>
          <h3 style={{ color: riskColor }}>
            {loading && !assessment
              ? "Assessing..."
              : assessment?.risk_level ?? "Not available"}
          </h3>
          <p>
            {assessment?.reasons?.length
              ? assessment.reasons.join(" ")
              : "Run an assessment to review the available readings."}
          </p>
        </div>

        <div
          className="hazard-risk-indicator"
          style={{ background: riskColor }}
        />
      </section>

      <div className="hazard-section-title">
        <div>
          <h3>Sensor Readings</h3>
          <p>Values used by the assessment rules</p>
        </div>
        <span>
          {sensorData?.mode === "demo" ? "DEMO DATA" : "API DATA"}
        </span>
      </div>

      <section className="hazard-sensor-grid">
        {sensorCards.map((sensor) => {
          const Icon = sensor.icon;

          return (
            <article className="hazard-sensor-card" key={sensor.name}>
              <div className="hazard-sensor-icon">
                <Icon size={21} />
              </div>
              <p>{sensor.name}</p>
              <strong>{sensor.value}</strong>
            </article>
          );
        })}
      </section>

      <section className="hazard-result-panel">
        <div className="hazard-panel-heading">
          <CheckCircle2 size={20} />
          <h3>Assessment Details</h3>
        </div>

        {assessment ? (
          <>
            <div className="hazard-detail-row">
              <span>Risk score</span>
              <strong>{assessment.risk_score} / 3</strong>
            </div>

            <div className="hazard-detail-row">
              <span>Assessment method</span>
              <strong>Prototype rules</strong>
            </div>

            <div className="hazard-reasons">
              <h4>Reasons</h4>
              <ul>
                {assessment.reasons.map((reason, index) => (
                  <li key={`${index}-${reason}`}>{reason}</li>
                ))}
              </ul>
            </div>

            <p className="hazard-warning">
              {assessment.warning}
            </p>
          </>
        ) : (
          <p>
            {loading
              ? "Calculating the assessment..."
              : "Assessment details will appear here when available."}
          </p>
        )}
      </section>
    </div>
  );
}

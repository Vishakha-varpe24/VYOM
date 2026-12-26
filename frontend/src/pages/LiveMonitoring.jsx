
import { useEffect, useState } from "react";
import {
  Thermometer,
  Droplets,
  Waves,
  CloudRain,
  Sprout,
  Activity,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "./LiveMonitoring.css";

const API_BASE_URL = "http://127.0.0.1:8000";

const SENSOR_CONFIG = [
  {
    key: "temperature",
    label: "Temperature",
    unit: "°C",
    icon: Thermometer,
    color: "teal",
    note: "Environmental temperature",
  },
  {
    key: "humidity",
    label: "Humidity",
    unit: "%",
    icon: Droplets,
    color: "blue",
    note: "Relative humidity",
  },
  {
    key: "water_level",
    label: "Water Level",
    unit: "cm",
    icon: Waves,
    color: "cyan",
    note: "Measured water level",
  },
  {
    key: "rain_detected",
    label: "Rain Detection",
    unit: "",
    icon: CloudRain,
    color: "blue",
    note: "Rain sensor status",
  },
  {
    key: "soil_moisture",
    label: "Soil Moisture",
    unit: "%",
    icon: Sprout,
    color: "green",
    note: "Soil moisture reading",
  },
  {
    key: "vibration",
    label: "Vibration",
    unit: "g",
    icon: Activity,
    color: "purple",
    note: "Vibration / acceleration",
  },
];

function formatValue(key, value) {
  if (key === "rain_detected") {
    return value ? "Rain Detected" : "No Rain";
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "--";
  }

  return Number(value.toFixed(2)).toString();
}

function getReadingValue(readings, key) {
  if (!readings) return undefined;

  const sensor = readings[key];

  // Supports both the demo API format and saved MongoDB records.
  if (sensor && typeof sensor === "object" && "value" in sensor) {
    return sensor.value;
  }

  return sensor;
}

export default function LiveMonitoring() {
  const [currentReadings, setCurrentReadings] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [dataMode, setDataMode] = useState("unknown");

  async function fetchSensorData(isRefresh = false) {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [sensorResponse, historyResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/sensors`),
        fetch(`${API_BASE_URL}/api/sensors/history?limit=20`),
      ]);

      if (!sensorResponse.ok) {
        throw new Error(
          `Sensor API returned status ${sensorResponse.status}`
        );
      }

      if (!historyResponse.ok) {
        throw new Error(
          `History API returned status ${historyResponse.status}`
        );
      }

      const sensorData = await sensorResponse.json();
      const historyData = await historyResponse.json();

      setCurrentReadings(sensorData.sensors || null);
      setDataMode(sensorData.mode || "unknown");
      setHistory(
        Array.isArray(historyData.readings)
          ? [...historyData.readings].reverse()
          : []
      );
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to fetch VYOM sensor data:", err);
      setError(
        "Unable to load data from the VYOM backend. Check that FastAPI is running on port 8000."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchSensorData();

    // Refresh readings every 10 seconds.
    const intervalId = setInterval(() => {
      fetchSensorData(true);
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const chartData = history
    .filter(
      (record) =>
        typeof record.temperature === "number" &&
        typeof record.water_level === "number"
    )
    .map((record, index) => ({
      reading: index + 1,
      temperature: record.temperature,
      waterLevel: record.water_level,
    }));

  const isDemo = dataMode === "demo";

  return (
    <div className="live-monitoring-page">
      <section className="live-intro">
        <div>
          <span className="live-eyebrow">
            VYOM / ENVIRONMENTAL INTELLIGENCE
          </span>
          <h2>Live Environmental Monitoring</h2>
          <p>
            Monitor environmental readings and review previously saved
            sensor records.
          </p>
          {lastUpdated && (
            <p style={{ marginTop: 8 }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <div className="live-demo-pill">
          <span />
          {isDemo ? "DEMO DATA" : "API CONNECTED"}
        </div>
      </section>

      {isDemo && (
        <section className="live-demo-notice">
          <AlertCircle size={20} />
          <div>
            <strong>Demo readings only</strong>
            <p>
              These values are illustrative. Physical sensors are not
              connected to the backend yet.
            </p>
          </div>
        </section>
      )}

      {error && (
        <section className="live-demo-notice" role="alert">
          <AlertCircle size={20} />
          <div>
            <strong>Connection issue</strong>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => fetchSensorData(true)}
              disabled={refreshing}
              style={{ marginTop: 10, cursor: "pointer" }}
            >
              {refreshing ? "Retrying..." : "Retry connection"}
            </button>
          </div>
        </section>
      )}

      <section>
        <div className="live-section-heading">
          <div>
            <h3>Current Sensor Readings</h3>
            <p>Values returned by the VYOM sensor API</p>
          </div>

          <button
            type="button"
            onClick={() => fetchSensorData(true)}
            disabled={refreshing}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #31485a",
              background: "#102536",
              color: "#edf4fb",
              cursor: refreshing ? "wait" : "pointer",
            }}
          >
            <RefreshCw size={14} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div
          className="live-sensor-grid"
          style={{ marginTop: 16 }}
          aria-live="polite"
        >
          {SENSOR_CONFIG.map((sensor) => {
            const Icon = sensor.icon;
            const value = getReadingValue(
              currentReadings,
              sensor.key
            );

            return (
              <article className="live-sensor-card" key={sensor.key}>
                <div className="live-card-top">
                  <div className={`live-sensor-icon ${sensor.color}`}>
                    <Icon size={21} />
                  </div>

                  <span className="live-sample-tag">
                    {loading ? "LOADING" : "API READING"}
                  </span>
                </div>

                <p className="live-sensor-label">{sensor.label}</p>

                <div className="live-reading-value">
                  <strong>
                    {loading
                      ? "..."
                      : value === undefined
                        ? "--"
                        : formatValue(sensor.key, value)}
                  </strong>

                  {sensor.unit && (
                    <span>{sensor.unit}</span>
                  )}
                </div>

                <p className="live-sensor-note">{sensor.note}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="live-chart-panel">
        <div className="live-chart-heading">
          <div>
            <h3>Sensor History</h3>
            <p>
              Temperature and water level from saved database records
            </p>
          </div>

          <span className="live-chart-badge">
            {history.length} SAVED RECORD{history.length === 1 ? "" : "S"}
          </span>
        </div>

        <div className="live-chart-legend">
          <span>
            <i className="live-legend-dot temperature-dot" />
            Temperature (°C)
          </span>
          <span>
            <i className="live-legend-dot water-dot" />
            Water Level (cm)
          </span>
        </div>

        <div className="live-chart-area">
          {loading ? (
            <p className="live-sensor-note">Loading sensor history...</p>
          ) : chartData.length === 0 ? (
            <p className="live-sensor-note">
              No saved numeric readings are available to display yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  stroke="#20374a"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="reading"
                  stroke="#91a5b8"
                  tick={{ fill: "#91a5b8", fontSize: 10 }}
                  label={{
                    value: "Saved record order",
                    position: "insideBottom",
                    offset: -2,
                    fill: "#91a5b8",
                    fontSize: 10,
                  }}
                />
                <YAxis
                  yAxisId="temperature"
                  stroke="#42d6c5"
                  tick={{ fill: "#91a5b8", fontSize: 10 }}
                  width={40}
                />
                <YAxis
                  yAxisId="water"
                  orientation="right"
                  stroke="#72b5ff"
                  tick={{ fill: "#91a5b8", fontSize: 10 }}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: "#102536",
                    border: "1px solid #31485a",
                    borderRadius: 8,
                    color: "#edf4fb",
                    fontSize: 12,
                  }}
                  labelFormatter={(label) => `Record ${label}`}
                />
                <Line
                  yAxisId="temperature"
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature"
                  stroke="#42d6c5"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  yAxisId="water"
                  type="monotone"
                  dataKey="waterLevel"
                  name="Water Level"
                  stroke="#72b5ff"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <p className="live-sensor-note">
          Chart values come from saved manual-test records until hardware
          readings are available. This chart does not represent a live
          physical sensor stream.
        </p>
      </section>
    </div>
  );
}

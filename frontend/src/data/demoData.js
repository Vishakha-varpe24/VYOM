
export const demoSensors = [
  {
    id: "temperature",
    name: "Temperature",
    value: "28.4",
    unit: "°C",
    detail: "BME280 sensor",
    icon: "thermometer",
  },
  {
    id: "humidity",
    name: "Humidity",
    value: "64",
    unit: "%",
    detail: "BME280 sensor",
    icon: "droplets",
  },
  {
    id: "water",
    name: "Water Level",
    value: "8.0",
    unit: "cm",
    detail: "Ultrasonic sensor",
    icon: "waves",
  },
  {
    id: "soil",
    name: "Soil Moisture",
    value: "42",
    unit: "%",
    detail: "Capacitive sensor",
    icon: "sprout",
  },
  {
    id: "pressure",
    name: "Atmospheric Pressure",
    value: "1008",
    unit: "hPa",
    detail: "BME280 sensor",
    icon: "gauge",
  },
  {
    id: "vibration",
    name: "Vibration",
    value: "0.03",
    unit: "g",
    detail: "MPU6050 sensor",
    icon: "activity",
  },
];

export const demoChartData = [
  { time: "09:00", temperature: 26.2, waterLevel: 6.2 },
  { time: "09:10", temperature: 26.8, waterLevel: 6.5 },
  { time: "09:20", temperature: 27.1, waterLevel: 6.4 },
  { time: "09:30", temperature: 27.4, waterLevel: 7.0 },
  { time: "09:40", temperature: 27.8, waterLevel: 7.2 },
  { time: "09:50", temperature: 28.4, waterLevel: 8.0 },
];

export const demoAlerts = [
  {
    id: 1,
    title: "Water level within demo range",
    detail: "Illustrative sensor reading",
    time: "09:50 AM",
    type: "info",
  },
  {
    id: 2,
    title: "Rain not detected",
    detail: "Illustrative raindrop sensor status",
    time: "09:45 AM",
    type: "normal",
  },
  {
    id: 3,
    title: "Hardware not connected",
    detail: "Sensor connection is not verified",
    time: "Demo status",
    type: "warning",
  },
];

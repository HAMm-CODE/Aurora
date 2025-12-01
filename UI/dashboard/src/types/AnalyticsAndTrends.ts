interface FrictionPoint {
  timeLabel: string;
  frictionFrom?: number;
  frictionTo?: number;
  friction?: number; // For single station plotting
}

interface TrafficPoint {
  timeLabel: string;
  volumeFrom?: number;
  volumeTo?: number;
}

interface ForecastHour {
  time: string;
  tempC: number;
  precipMm: number;
}

interface RouteLocation {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

// KITKA Sensor API Response Types
interface KitkaHistoryEntry {
  time: string; // ISO8601 timestamp
  value: number; // Friction value
}

interface KitkaSensorData {
  sensorId: string;
  name: string;
  shortName: string;
  history: KitkaHistoryEntry[];
}

interface KitkaSensorResponse {
  stationId: string;
  kitkaSensors: KitkaSensorData[];
}

type DepartureChoice = 'now' | 'plus1' | 'plus2';

export type {
  FrictionPoint,
  TrafficPoint,
  ForecastHour,
  RouteLocation,
  DepartureChoice,
  KitkaSensorResponse,
  KitkaSensorData,
  KitkaHistoryEntry
}
interface MapData {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  roadCondition: string;
}

interface WeatherData {
  region: string
  weatherIcon: string
  temperature: number
  windSpeed: number
  precipitation: number
}

interface SummaryData {
  temperature: number,
  roadSurfaceFriction: number,
  trafficCongestionLevel: string,
  alerts: [
    string
  ]
}

export type { MapData, WeatherData, SummaryData }
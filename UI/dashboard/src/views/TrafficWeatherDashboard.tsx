import React, { useState, useEffect } from 'react';
import { Info, Sun, Cloud, CloudRain, CloudSnow, Wind, Loader } from 'lucide-react';
// import FinlandRegionsMap from './FinlandRegionsMap';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface WeatherData {
  temp: string;
  time: string;
  condition: string;
  icon: string;
}

interface Alert {
  color: string;
  text: string;
  severity: string;
  eventCode?: string;
  eventName?: string;
}

interface CameraStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  presets: CameraPreset[];
}

interface CameraPreset {
  id: string;
  presentationName: string;
  imageUrl: string;
  stationId: string; 
}

interface RoadWeatherStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  roadTemperature?: number;
  airTemperature?: number;
  windSpeed?: number;
  humidity?: number;
  precipitation?: number;
  roadCondition?: string;
  visibility?: number;
}

interface FmiPointData {
  temperature?: number;
  windSpeed?: number;
  phenomenonCode?: string;
  timestamp?: string;
}

const getFinnishRegionForCoordinates = (lat: number, lon: number): string | null => {
  if (lat >= 59.75 && lat <= 60.70 && lon >= 23.00 && lon <= 26.30) {
    return 'Uusimaa';
  }

  if (lat >= 60.00 && lat <= 61.70 && lon >= 21.00 && lon <= 23.80) {
    return 'Varsinais-Suomi';
  }

  if (lat >= 60.80 && lat <= 62.50 && lon >= 21.00 && lon <= 23.50) {
    return 'Satakunta';
  }

  if (lat >= 60.60 && lat <= 61.40 && lon >= 23.50 && lon <= 25.50) {
    return 'Kanta-Häme';
  }

  if (lat >= 60.70 && lat <= 61.80 && lon >= 25.00 && lon <= 26.30) {
    return 'Päijät-Häme';
  }

  if (lat >= 60.80 && lat <= 62.30 && lon >= 22.50 && lon <= 24.80) {
    return 'Pirkanmaa';
  }

  if (lat >= 60.40 && lat <= 61.30 && lon >= 26.00 && lon <= 28.00) {
    return 'Kymenlaakso';
  }

  if (lat >= 60.70 && lat <= 61.80 && lon >= 27.50 && lon <= 30.00) {
    return 'Etelä-Karjala';
  }

  if (lat >= 61.20 && lat <= 62.50 && lon >= 26.00 && lon <= 29.00) {
    return 'Etelä-Savo';
  }

  if (lat >= 62.40 && lat <= 63.80 && lon >= 26.00 && lon <= 28.50) {
    return 'Pohjois-Savo';
  }

  if (lat >= 61.80 && lat <= 63.40 && lon >= 28.50 && lon <= 31.80) {
    return 'Pohjois-Karjala';
  }

  if (lat >= 61.70 && lat <= 63.50 && lon >= 24.00 && lon <= 26.50) {
    return 'Keski-Suomi';
  }

  if (lat >= 62.00 && lat <= 63.80 && lon >= 21.00 && lon <= 23.00) {
    return 'Etelä-Pohjanmaa';
  }

  if (lat >= 62.80 && lat <= 64.00 && lon >= 21.00 && lon <= 22.80) {
    return 'Pohjanmaa';
  }

  if (lat >= 63.20 && lat <= 64.30 && lon >= 22.00 && lon <= 25.00) {
    return 'Keski-Pohjanmaa';
  }

  if (lat >= 64.00 && lat <= 66.60 && lon >= 23.50 && lon <= 28.50) {
    return 'Pohjois-Pohjanmaa';
  }

  if (lat >= 64.00 && lat <= 66.80 && lon >= 27.00 && lon <= 30.00) {
    return 'Kainuu';
  }

  if (lat >= 66.00 && lat <= 70.10 && lon >= 20.00 && lon <= 30.00) {
    return 'Lappi';
  }

  if (lat >= 59.75 && lat <= 60.60 && lon >= 19.80 && lon <= 21.20) {
    return 'Ahvenanmaa';
  }

  return null;
};

const fetchFmiAlertsForRegion = async (regionName: string): Promise<Alert[]> => {
  try {
    const response = await fetch('https://alerts.fmi.fi/cap/feed/atom_en-GB.xml');
    if (!response.ok) {
      throw new Error('Failed to fetch FMI alerts');
    }

    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');

    const entries = Array.from(xml.getElementsByTagName('entry'));
    const regionAlerts: Alert[] = [];
    const allAlerts: Alert[] = [];

    const regionLower = regionName.toLowerCase();

    for (const entry of entries) {
      const contentNode = entry.getElementsByTagName('content')[0];
      if (!contentNode) continue;

      const alertNode =
        contentNode.getElementsByTagName('alert')[0] ||
        contentNode.getElementsByTagName('cap:alert')[0];
      if (!alertNode) continue;

      const infoNodes = alertNode.getElementsByTagName('info');
      if (!infoNodes || infoNodes.length === 0) continue;

  
      let chosenInfo: Element | null = null;
      for (const info of Array.from(infoNodes)) {
        const langNode = info.getElementsByTagName('language')[0];
        const lang = langNode?.textContent?.trim();
        if (lang === 'en-GB') {
          chosenInfo = info;
          break;
        }
      }
      if (!chosenInfo) chosenInfo = infoNodes[0];
      if (!chosenInfo) continue;

      const severityText = chosenInfo.getElementsByTagName('severity')[0]?.textContent?.trim() || '';
      const eventText = chosenInfo.getElementsByTagName('event')[0]?.textContent?.trim() || '';
      const headlineText = chosenInfo.getElementsByTagName('headline')[0]?.textContent?.trim() || '';
      const descriptionText = chosenInfo.getElementsByTagName('description')[0]?.textContent?.trim() || '';

      let eventCode: string | undefined;
      const parameterNodes = chosenInfo.getElementsByTagName('parameter');
      for (const param of Array.from(parameterNodes)) {
        const valueName = param.getElementsByTagName('valueName')[0]?.textContent || '';
        const value = param.getElementsByTagName('value')[0]?.textContent || '';
        if (valueName === 'eventCode') {
          eventCode = value;
          break;
        }
      }

      const areaNodes = chosenInfo.getElementsByTagName('area');
      let coversRegion = false;
      const areaNames: string[] = [];

      for (const area of Array.from(areaNodes)) {
        const areaDescNode = area.getElementsByTagName('areaDesc')[0];
        const areaDesc = (areaDescNode?.textContent || '').trim();
        if (!areaDesc) continue;

        areaNames.push(areaDesc);
        const areaLower = areaDesc.toLowerCase();

        if (areaLower.includes(regionLower)) {
          coversRegion = true;
        }
      }

      let color: 'red' | 'yellow' | 'green' = 'yellow';
      const sevLower = severityText.toLowerCase();
      if (sevLower === 'extreme' || sevLower === 'severe') color = 'red';
      else if (sevLower === 'minor') color = 'green';

      const pieces: string[] = [];
      if (eventText) pieces.push(eventText);
      if (headlineText && headlineText !== eventText) pieces.push(headlineText);
      if (descriptionText) pieces.push(descriptionText);

      const fullText = pieces.join(' – ');
      const trimmedText = fullText.length > 300 ? fullText.slice(0, 297) + '...' : fullText;

      const alertObj: Alert = {
        color,
        text: trimmedText || `Weather warning (${regionName})`,
        severity: severityText || 'unknown',
        eventCode,
        eventName: eventText || headlineText || 'Weather warning',
      };

      allAlerts.push(alertObj);
      if (coversRegion) {
        regionAlerts.push(alertObj);
      }
    }

    console.log(
      `FMI alerts: total=${allAlerts.length}, matching region '${regionName}'=${regionAlerts.length}`
    );

    if (regionAlerts.length > 0) {
      return regionAlerts;
    }

    return allAlerts;
  } catch (err) {
    console.error('Error fetching/parsing FMI alerts:', err);
    return [];
  }
};

const fetchFmiPointForecast = async (lat: number, lon: number): Promise<FmiPointData | null> => {
  try {
    const snap = (n: number) => Math.round(n / 0.025) * 0.025;

    const url =
      `https://opendata.fmi.fi/wfs?` +
      `service=WFS&version=2.0.0&request=GetFeature&` +
      `storedquery_id=fmi::forecast::meps::surface::point::simple&` +
      `latlon=${snap(lat)},${snap(lon)}&` +
      `parameters=temperature,windspeedms,WeatherSymbol3`;

    const response = await fetch(url);
    if (!response.ok) {
      console.error('FMI WFS response not OK:', response.status, response.statusText);
      throw new Error('Failed to fetch FMI point forecast');
    }

    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');

    const exception = xml.getElementsByTagName('ows:ExceptionText')[0];
    if (exception) {
      console.error('FMI ServiceException:', exception.textContent);
      return null;
    }

    const elements =
      Array.from(xml.getElementsByTagName('BsWfs:BsWfsElement')) ??
      Array.from(xml.getElementsByTagName('BsWfsElement'));

    if (elements.length === 0) {
      console.warn('No BsWfs:BsWfsElement in FMI MEPS response');
      return null;
    }

    let latestTemperature: number | undefined;
    let latestWindSpeed: number | undefined;
    let latestPhenomenonCode: string | undefined;
    let latestTime: string | undefined;

    for (const el of elements) {
      const nameNode =
        el.getElementsByTagName('BsWfs:ParameterName')[0] ||
        el.getElementsByTagName('ParameterName')[0];
      const valueNode =
        el.getElementsByTagName('BsWfs:ParameterValue')[0] ||
        el.getElementsByTagName('ParameterValue')[0];
      const timeNode =
        el.getElementsByTagName('BsWfs:Time')[0] ||
        el.getElementsByTagName('Time')[0];

      const paramName = nameNode?.textContent || '';
      const paramValue = valueNode?.textContent || '';
      const time = timeNode?.textContent || '';

      if (!paramName || !paramValue) continue;

      if (paramName === 'temperature') {
        latestTemperature = parseFloat(paramValue);
        latestTime = time;
      } else if (paramName === 'windspeedms') {
        latestWindSpeed = parseFloat(paramValue);
        latestTime = time;
      } else if (paramName === 'WeatherSymbol3') {
        latestPhenomenonCode = paramValue;
        latestTime = time;
      }
    }

    if (
      latestTemperature === undefined &&
      latestWindSpeed === undefined &&
      latestPhenomenonCode === undefined
    ) {
      console.warn('FMI MEPS point forecast: no usable parameters for this location');
      return null;
    }

    return {
      temperature: latestTemperature,
      windSpeed: latestWindSpeed,
      phenomenonCode: latestPhenomenonCode,
      timestamp: latestTime,
    };
  } catch (err) {
    console.error('Error fetching/parsing FMI MEPS point forecast:', err);
    return null;
  }
};

const classifyRoadType = (name: string): 'Highways' | 'Local Roads' | 'City Streets' => {
  if (/\b(e\d+|vt\s*\d+|valtatie\b)/i.test(name)) {
    return 'Highways';
  }

  if (/\b(kt\s*\d+|kantatie\b|mt\s*\d+|seututie\b|yhdystie\b)/i.test(name)) {
    return 'Local Roads';
  }

  return 'City Streets';
};

const TrafficWeatherDashboard: React.FC = () => {
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCamera, setSelectedCamera] = useState('');
  const [roadType, setRoadType] = useState<'Highways' | 'Local Roads' | 'City Streets'>('Highways');
  const [conditions, setConditions] = useState<'Icy' | 'Clear' | 'Wet' | 'Snowy'>('Icy');
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTemp, setCurrentTemp] = useState('');
  const [cameraStations, setCameraStations] = useState<CameraStation[]>([]);
  const [cameraPresets, setCameraPresets] = useState<CameraPreset[]>([]);
  const [currentCameraImage, setCurrentCameraImage] = useState('');
  const [cameraLoading, setCameraLoading] = useState(false);
  const [lastImageUpdate, setLastImageUpdate] = useState<Date | null>(null);
  const [selectedCameraLocation, setSelectedCameraLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [nearestWeatherStation, setNearestWeatherStation] = useState<RoadWeatherStation | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [fmiPointData, setFmiPointData] = useState<FmiPointData | null>(null);
  const [selectedAlertType, setSelectedAlertType] = useState<string>('all');
  const [cameraSearchTerm, setCameraSearchTerm] = useState('');

  // Haversine distance
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const fetchNearestWeatherStation = async (lat: number, lon: number) => {
    try {
      const stationsResponse = await fetch('https://tie.digitraffic.fi/api/weather/v1/stations', {
        headers: {
          'Digitraffic-User': 'TrafficWeatherDashboard/1.0',
          'Accept-Encoding': 'gzip',
        },
      });

      if (!stationsResponse.ok) {
        throw new Error('Failed to fetch weather stations');
      }

      const stationsData = await stationsResponse.json();

      let nearestStation: RoadWeatherStation | null = null;
      let minDistance = Infinity;

      stationsData.features.forEach((feature: any) => {
        const stationLat = feature.geometry.coordinates[1];
        const stationLon = feature.geometry.coordinates[0];
        const distance = calculateDistance(lat, lon, stationLat, stationLon);

        if (distance < minDistance) {
          minDistance = distance;
          nearestStation = {
            id: String(feature.id),
            name: feature.properties.name || feature.properties?.names?.fi || 'Unknown',
            lat: stationLat,
            lon: stationLon,
          };
        }
      });

      if (nearestStation) {
        const weatherResponse = await fetch(
          `https://tie.digitraffic.fi/api/weather/v1/stations/${nearestStation.id}/data`,
          {
            headers: {
              'Digitraffic-User': 'TrafficWeatherDashboard/1.0',
              'Accept-Encoding': 'gzip',
            },
          }
        );

        if (weatherResponse.ok) {
          const weatherData = await weatherResponse.json();

          const sensorData: Record<string, number> = {};
          if (weatherData.sensorValues) {
            weatherData.sensorValues.forEach((sensor: any) => {
              if (typeof sensor.sensorValue === 'number') {
                sensorData[sensor.name] = sensor.sensorValue;
              }
            });
          }

          const stationWithWeather: RoadWeatherStation = {
            ...nearestStation,
            roadTemperature: sensorData['TIE_1'] ?? sensorData['ILMA'],
            airTemperature: sensorData['ILMA'],
            windSpeed: sensorData['TUULI'] ?? sensorData['KESKITUULI'],
            humidity: sensorData['KOSTEUS'],
            precipitation: sensorData['SADEMAARA_1H'],
            visibility: sensorData['NÄKYVYYS'],
          };

          setNearestWeatherStation(stationWithWeather);

          const region = getFinnishRegionForCoordinates(stationWithWeather.lat, stationWithWeather.lon);
          setSelectedRegion(region || null);

          if (region) {
            const fmiAlerts = await fetchFmiAlertsForRegion(region);
            setAlerts(fmiAlerts);
            setSelectedAlertType('all');
          } else {
            setAlerts([]);
          }

          const pointData = await fetchFmiPointForecast(stationWithWeather.lat, stationWithWeather.lon);
          setFmiPointData(pointData);
        }
      }
    } catch (err) {
      console.error('Error fetching weather station data:', err);
    }
  };

  const fetchCameraStations = async () => {
    try {
      const response = await fetch('https://tie.digitraffic.fi/api/weathercam/v1/stations', {
        headers: {
          'Digitraffic-User': 'TrafficWeatherDashboard/1.0',
          'Accept-Encoding': 'gzip',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch camera stations');
      }

      const data = await response.json();

      const stations: CameraStation[] = data.features
        .filter((feature: any) => feature.properties.presets && feature.properties.presets.length > 0)
        .map((feature: any) => ({
          id: String(feature.id),
          name: feature.properties.name || feature.properties.names?.fi || 'Unknown',
          lat: feature.geometry.coordinates[1],
          lon: feature.geometry.coordinates[0],
          presets: feature.properties.presets.map((preset: any) => ({
            id: String(preset.id),
            presentationName: preset.presentationName || 'Camera View',
            imageUrl: `https://weathercam.digitraffic.fi/${preset.id}.jpg`,
            stationId: String(feature.id),
          })),
        }))
        .slice(0, 200);

      setCameraStations(stations);

      const allPresets: CameraPreset[] = [];
      stations.forEach((station) => {
        station.presets.forEach((preset) => {
          allPresets.push({
            ...preset,
            presentationName: `${station.name} - ${preset.presentationName}`,
          });
        });
      });

      setCameraPresets(allPresets);

      if (allPresets.length > 0) {
        setSelectedCamera(allPresets[0].id);
      }
    } catch (err) {
      console.error('Error fetching camera stations:', err);
    }
  };

  const loadCameraImage = async (cameraId: string) => {
    if (!cameraId) return;

    setCameraLoading(true);
    try {
      const imageUrl = `https://weathercam.digitraffic.fi/${cameraId}.jpg?t=${Date.now()}`;
      setCurrentCameraImage(imageUrl);
      setLastImageUpdate(new Date());
    } catch (err) {
      console.error('Error loading camera image:', err);
    } finally {
      setCameraLoading(false);
    }
  };

  const fetchWeatherData = async (location: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=61.4978&longitude=23.7610&current=temperature_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=1`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch weather data');
      }

      const data = await response.json();

      setCurrentTemp(`${Math.round(data.current.temperature_2m)}°C`);

      const currentHour = new Date().getHours();
      const forecastData: WeatherData[] = [];

      for (let i = 0; i < 4; i++) {
        const hourIndex = currentHour + i;
        if (hourIndex < data.hourly.temperature_2m.length) {
          const temp = Math.round(data.hourly.temperature_2m[hourIndex]);
          const weatherCode = data.hourly.weather_code[hourIndex];
          const time = new Date(data.hourly.time[hourIndex]);

          forecastData.push({
            temp: `${temp}°C`,
            time: time.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }),
            condition: getWeatherCondition(weatherCode),
            icon: getWeatherIcon(weatherCode),
          });
        }
      }

      setWeatherData(forecastData);
    } catch (err) {
      setError('Unable to fetch weather data');
      console.error(err);
      setWeatherData([
        { temp: '18°C', time: '12:00', condition: 'Clear', icon: 'sun' },
        { temp: '18°C', time: '13:00', condition: 'Clear', icon: 'sun' },
        { temp: '19°C', time: '14:00', condition: 'Clear', icon: 'sun' },
        { temp: '19°C', time: '15:00', condition: 'Clear', icon: 'sun' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherCondition = (code: number): string => {
    if (code === 0) return 'Clear';
    if (code <= 3) return 'Partly Cloudy';
    if (code <= 48) return 'Foggy';
    if (code <= 67) return 'Rainy';
    if (code <= 77) return 'Snowy';
    if (code <= 82) return 'Rain Showers';
    return 'Stormy';
  };

  const getWeatherIcon = (code: number): string => {
    if (code === 0) return 'sun';
    if (code <= 3) return 'cloud';
    if (code <= 67) return 'rain';
    if (code <= 77) return 'snow';
    return 'wind';
  };

  const renderWeatherIcon = (iconType: string) => {
    switch (iconType) {
      case 'sun':
        return <Sun className="w-8 h-8 text-yellow-400" />;
      case 'cloud':
        return <Cloud className="w-8 h-8 text-gray-400" />;
      case 'rain':
        return <CloudRain className="w-8 h-8 text-blue-400" />;
      case 'snow':
        return <CloudSnow className="w-8 h-8 text-blue-300" />;
      case 'wind':
        return <Wind className="w-8 h-8 text-gray-500" />;
      default:
        return <Sun className="w-8 h-8 text-yellow-400" />;
    }
  };

  const handleLocationSearch = () => {
    fetchWeatherData(searchLocation);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLocationSearch();
    }
  };

  const getDetectedCondition = (): 'Icy' | 'Snowy' | 'Wet' | 'Clear' | null => {
    if (!nearestWeatherStation && !fmiPointData) return null;

    const roadTemp = nearestWeatherStation?.roadTemperature;
    const precip = nearestWeatherStation?.precipitation;
    const phenomenonCode = fmiPointData?.phenomenonCode
      ? parseInt(fmiPointData.phenomenonCode, 10)
      : undefined;

    if (roadTemp !== undefined && roadTemp <= 0) {
      if (phenomenonCode && phenomenonCode >= 70 && phenomenonCode <= 82) {
        return 'Snowy';
      }
      return 'Icy';
    }

    if (precip !== undefined && precip > 0) {
      if (phenomenonCode && phenomenonCode >= 70 && phenomenonCode <= 82) {
        return 'Snowy';
      }
      return 'Wet';
    }

    return 'Clear';
  };

  const alertMatchesCondition = (alert: Alert, cond: 'Icy' | 'Clear' | 'Wet' | 'Snowy'): boolean => {
    if (cond === 'Clear') {
      return true;
    }

    const text = ((alert.text || '') + ' ' + (alert.eventName || '')).toLowerCase();

    if (cond === 'Icy') {
      return (
        text.includes('ice') ||
        text.includes('icy') ||
        text.includes('slippery') ||
        text.includes('freezing')
      );
    }
    if (cond === 'Snowy') {
      return (
        text.includes('snow') ||
        text.includes('blizzard') ||
        text.includes('snowfall') ||
        text.includes('snowstorm')
      );
    }
    if (cond === 'Wet') {
      return (
        text.includes('rain') ||
        text.includes('shower') ||
        text.includes('thunderstorm') ||
        text.includes('flood') ||
        text.includes('wet')
      );
    }

    return true;
  };

  const getFilteredCameraPresets = (): CameraPreset[] => {
    const locTerm = searchLocation.trim().toLowerCase();
    const camTerm = cameraSearchTerm.trim().toLowerCase();

    return cameraPresets.filter((preset) => {
      const text = preset.presentationName.toLowerCase();

      const station = cameraStations.find((s) => s.id === preset.stationId);
      const stationType = station ? classifyRoadType(station.name) : 'Local Roads';

      const matchesRoadType = stationType === roadType;
      const matchesLocation = locTerm === '' ? true : text.includes(locTerm);
      const matchesCameraSearch = camTerm === '' ? true : text.includes(camTerm);

      return matchesRoadType && matchesLocation && matchesCameraSearch;
    });
  };

  const filteredCameraPresets = getFilteredCameraPresets();
  const detectedCondition = getDetectedCondition();

  useEffect(() => {
    fetchWeatherData(searchLocation);
    fetchCameraStations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCamera && cameraStations.length > 0) {
      loadCameraImage(selectedCamera);

      const station = cameraStations.find((s) =>
        s.presets.some((p) => p.id === selectedCamera)
      );

      if (station) {
        setSelectedCameraLocation({ lat: station.lat, lon: station.lon });

        const regionFromCamera = getFinnishRegionForCoordinates(station.lat, station.lon);
        setSelectedRegion(regionFromCamera || null);

        fetchNearestWeatherStation(station.lat, station.lon);
      }

      const interval = setInterval(() => {
        loadCameraImage(selectedCamera);
      }, 60000);

      return () => clearInterval(interval);
    } else {
      setNearestWeatherStation(null);
      setSelectedCameraLocation(null);
      setSelectedRegion(null);
      setAlerts([]);
      setFmiPointData(null);
      setSelectedAlertType('all');
    }
  }, [selectedCamera, cameraStations]);

  useEffect(() => {
    const filtered = getFilteredCameraPresets();

    if (filtered.length === 0) {
      if (selectedCamera !== '') {
        setSelectedCamera('');
      }
    } else if (!filtered.some((p) => p.id === selectedCamera)) {
      setSelectedCamera(filtered[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchLocation, cameraSearchTerm, cameraPresets, roadType]);

  const alertTypeOptions = Array.from(
    new Map(
      alerts.map((a) => {
        const value = a.eventCode || a.eventName || 'other';
        const label = a.eventName || a.eventCode || 'Other';
        return [value, label];
      })
    ).entries()
  );

  const alertsFilteredByType = alerts.filter((alert) => {
    if (selectedAlertType === 'all') return true;

    const value = alert.eventCode || alert.eventName;
    return value === selectedAlertType;
  });

  const alertsFilteredByTypeAndCondition = alertsFilteredByType.filter((alert) =>
    alertMatchesCondition(alert, conditions)
  );

  const alertsToShow =
    alertsFilteredByTypeAndCondition.length > 0
      ? alertsFilteredByTypeAndCondition
      : alertsFilteredByType.length > 0
      ? alertsFilteredByType
      : alerts;

  return (
    <div className="min-h-screen p-6 align-middle">
      <div className="max-w-full mx-auto grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border-2 border-gray-300 p-6">
          <h2 className="text-xl font-semibold mb-4">Live Traffic & Road Conditions</h2>

          <div className="mb-4">
            <input
              type="text"
              placeholder="Search location (e.g. Tampere, Helsinki)..."
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-4 border border-gray-300 rounded-lg p-4">
            <h3 className="text-center font-medium mb-3">Live Camera</h3>
            <div className="bg-gray-900 rounded-lg overflow-hidden relative">
              {cameraLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75 z-10">
                  <Loader className="w-8 h-8 animate-spin text-white" />
                </div>
              )}
              {currentCameraImage ? (
                <img
                  src={currentCameraImage}
                  alt="Live camera feed"
                  className="w-full h-auto"
                  onError={(e) => {
                    console.error('Image load error');
                    e.currentTarget.src =
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Crect width='400' height='250' fill='%23222'/%3E%3Ctext x='200' y='125' text-anchor='middle' fill='%23999' font-size='16'%3ECamera Unavailable%3C/text%3E%3C/svg%3E";
                  }}
                />
              ) : (
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Crect width='400' height='250' fill='%23222'/%3E%3Ctext x='200' y='125' text-anchor='middle' fill='%23999' font-size='16'%3ESelect a camera%3C/text%3E%3C/svg%3E"
                  alt="No camera selected"
                  className="w-full h-auto"
                />
              )}
            </div>
            {lastImageUpdate && (
              <p className="text-xs text-gray-500 text-center mt-2">
                Last updated:{' '}
                {lastImageUpdate.toLocaleDateString()} {' '}
                {lastImageUpdate.toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-300 rounded-lg p-4">
              <h4 className="font-medium mb-3 text-center">Location info</h4>
              <p className="text-sm text-gray-600 text-center">
                {nearestWeatherStation ? (
                  <>
                    <span className="font-semibold">
                      {nearestWeatherStation.name}
                    </span>
                    {selectedRegion && (
                      <>
                        <br />
                        Region: {selectedRegion}
                      </>
                    )}
                    {nearestWeatherStation.roadTemperature !== undefined && (
                      <>
                        <br />
                        Road: {Math.round(nearestWeatherStation.roadTemperature)}°C
                      </>
                    )}
                    {nearestWeatherStation.airTemperature !== undefined && (
                      <>
                        <br />
                        Air: {Math.round(nearestWeatherStation.airTemperature)}°C
                      </>
                    )}
                    {fmiPointData && (
                      <>
                        <br />
                        FMI forecast temp:{' '}
                        {fmiPointData.temperature !== undefined
                          ? `${fmiPointData.temperature.toFixed(1)}°C`
                          : '-'}
                        {fmiPointData.windSpeed !== undefined && (
                          <>
                            <br />
                            FMI wind: {fmiPointData.windSpeed.toFixed(1)} m/s
                          </>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    Location: {searchLocation || 'N/A'}
                    {currentTemp && (
                      <>
                        <br />
                        Current: {currentTemp}
                      </>
                    )}
                  </>
                )}
              </p>
              {selectedCameraLocation && (
                <p className="text-xs text-gray-500 text-center mt-2">
                  Lat: {selectedCameraLocation.lat.toFixed(3)}, Lon:{' '}
                  {selectedCameraLocation.lon.toFixed(3)}
                </p>
              )}
              {fmiPointData?.timestamp && (
                <p className="text-xs text-gray-400 text-center mt-1">
                  FMI time: {new Date(fmiPointData.timestamp).toLocaleTimeString()}
                </p>
              )}

              {nearestWeatherStation && (
                <>
                  <div className="mt-3 text-xs text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 rounded-full border border-gray-300 mr-1">
                      Selected: <span className="ml-1 font-semibold">{conditions}</span>
                    </span>
                    {detectedCondition && (
                      <span
                        className={
                          'inline-flex items-center justify-center px-2 py-1 rounded-full border ml-1 ' +
                          (detectedCondition === conditions
                            ? 'border-green-400 text-green-600'
                            : 'border-yellow-400 text-yellow-700')
                        }
                      >
                        Detected:{' '}
                        <span className="ml-1 font-semibold">{detectedCondition}</span>
                      </span>
                    )}
                  </div>

                  <div className="mt-1 text-[11px] text-gray-500 text-center leading-relaxed">
                    <div>
                      Road type:{' '}
                      <span className="font-semibold">
                        {roadType}
                      </span>
                    </div>
                    <div>
                      Alert filter:{' '}
                      <span className="font-semibold">
                        {selectedAlertType === 'all' ? 'All types' : selectedAlertType}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Live camera
                </label>

                <input
                  type="text"
                  placeholder="Filter cameras by city/road..."
                  value={cameraSearchTerm}
                  onChange={(e) => setCameraSearchTerm(e.target.value)}
                  className="w-full px-3 py-1 mb-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  disabled={cameraPresets.length === 0}
                >
                  {cameraPresets.length === 0 ? (
                    <option>Loading cameras...</option>
                  ) : filteredCameraPresets.length === 0 ? (
                    <option>No cameras match filters</option>
                  ) : (
                    filteredCameraPresets.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.presentationName}
                      </option>
                    ))
                  )}
                </select>
                <p className="mt-1 text-[11px] text-gray-500">
                  Showing cameras on: <span className="font-semibold">{roadType}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Road Type
                </label>
                <select
                  value={roadType}
                  onChange={(e) => setRoadType(e.target.value as typeof roadType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Highways">Highways</option>
                  <option value="Local Roads">Local Roads</option>
                  <option value="City Streets">City Streets</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conditions
                </label>
                <select
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value as typeof conditions)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Icy">Icy</option>
                  <option value="Clear">Clear</option>
                  <option value="Wet">Wet</option>
                  <option value="Snowy">Snowy</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border-2 border-gray-300 p-6">
          <h2 className="text-xl font-semibold mb-4">Weather Forecast & Alerts</h2>

          <div className="border border-gray-300 rounded-lg p-4 mb-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-8 h-8 animate-spin" />
                <span className="ml-2 text-gray-600">Loading weather data...</span>
              </div>
            ) : error ? (
              <div className="text-center text-red-500 py-4">{error}</div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {weatherData.map((item, index) => (
                  <div
                    key={index}
                    className="border border-gray-300 rounded-lg p-3 flex flex-col items-center"
                  >
                    {renderWeatherIcon(item.icon)}
                    <div className="text-lg font-semibold mt-2">{item.temp}</div>
                    <div className="text-sm text-gray-600">{item.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-gray-300 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-semibold mb-2">
              FMI Road Weather (Point Forecast)
            </h3>
            <p className="text-xs text-gray-500 mb-3">
              Source: FMI Open Data (MEPS surface point forecast)
            </p>

            {selectedCamera && nearestWeatherStation && fmiPointData ? (
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="border border-gray-200 rounded-md p-2 text-center">
                  <div className="text-xs text-gray-500 mb-1">Region</div>
                  <div className="font-semibold">
                    {selectedRegion || 'N/A'}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-md p-2 text-center">
                  <div className="text-xs text-gray-500 mb-1">Temperature</div>
                  <div className="font-semibold">
                    {fmiPointData.temperature !== undefined
                      ? `${fmiPointData.temperature.toFixed(1)}°C`
                      : '-'}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-md p-2 text-center">
                  <div className="text-xs text-gray-500 mb-1">Wind speed</div>
                  <div className="font-semibold">
                    {fmiPointData.windSpeed !== undefined
                      ? `${fmiPointData.windSpeed.toFixed(1)} m/s`
                      : '-'}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-md p-2 text-center col-span-2">
                  <div className="text-xs text-gray-500 mb-1">Weather symbol code</div>
                  <div className="font-semibold">
                    {fmiPointData.phenomenonCode || '-'}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-md p-2 text-center">
                  <div className="text-xs text-gray-500 mb-1">Valid time</div>
                  <div className="font-semibold text-xs">
                    {fmiPointData.timestamp
                      ? new Date(fmiPointData.timestamp).toLocaleTimeString()
                      : '-'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                Select a live camera to view FMI point forecast for that area.
              </div>
            )}
          </div>

          {/* Alerts + Map */}
          <div className="border border-gray-300 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3 gap-4">
              <div className="flex flex-col">
                <h3 className="text-lg font-semibold">
                  Alerts {selectedRegion && (
                    <span className="text-sm text-gray-600 ml-1">
                      ({selectedRegion})
                    </span>
                  )}
                </h3>
                {nearestWeatherStation && (
                  <span className="text-xs text-gray-500">
                    Based on nearest Digitraffic station: {nearestWeatherStation.name}
                  </span>
                )}
                <span className="text-[11px] text-gray-500 mt-1">
                  Filtering by: <span className="font-semibold">{conditions}</span> conditions
                </span>
              </div>

              <div className="flex flex-col items-end">
                <label className="text-xs text-gray-500 mb-1">
                  Filter by warning type
                </label>
                <select
                  value={selectedAlertType}
                  onChange={(e) => setSelectedAlertType(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All types</option>
                  {alertTypeOptions.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">
                Source: FMI CAP (region-aware; falls back to national warnings)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                {!selectedCamera && alerts.length === 0 && (
                  <div className="text-sm text-gray-500">
                    Select a live camera to view official FMI warnings for that area.
                  </div>
                )}

                {selectedCamera && alerts.length === 0 && (
                  <div className="text-sm text-gray-500 mb-2">
                    No active FMI weather warnings for this region at the moment.
                  </div>
                )}

                {selectedCamera &&
                  alerts.length > 0 &&
                  alertsFilteredByTypeAndCondition.length === 0 && (
                    <div className="text-[11px] text-gray-500 mb-1">
                      No warnings matching "
                      <span className="font-semibold">{conditions}</span>" – showing all warnings of
                      the selected type instead.
                    </div>
                  )}

                {alertsToShow.map((alert, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-1 border border-gray-300 rounded-md p-2"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          alert.color === 'red'
                            ? 'bg-red-500'
                            : alert.color === 'green'
                            ? 'bg-green-500'
                            : 'bg-yellow-400'
                        }`}
                      ></div>
                      <span className="text-[11px] uppercase tracking-wide text-gray-600">
                        {alert.eventName || 'Weather warning'}
                      </span>
                      <span className="ml-auto text-[10px] text-gray-400">
                        {alert.severity}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-xs flex-1">{alert.text}</span>
                      <button className="w-6 h-6 border-2 border-gray-400 rounded-full flex items-center justify-center hover:bg-gray-100">
                        <Info className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center border border-gray-300 rounded-lg p-4">
                {selectedCameraLocation ? (
                  <MapContainer
                    center={[selectedCameraLocation.lat, selectedCameraLocation.lon]}
                    zoom={8}
                    scrollWheelZoom={false}
                    className="w-full h-80 rounded-md"
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution="&copy; OpenStreetMap contributors"
                    />
                    <Circle
                      center={[selectedCameraLocation.lat, selectedCameraLocation.lon]}
                      radius={20000} // 20 km highlight
                      pathOptions={{ color: 'blue', fillOpacity: 0.2 }}
                    />
                  </MapContainer>
                ) : (
                  <p className="text-sm text-gray-500 text-center">
                    Select a live camera to view the location on the map.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficWeatherDashboard;
  
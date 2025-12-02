import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
//TrafficWeatherDashboard.tsx
import { useState, useEffect } from 'react';
import { Info, Sun, Cloud, CloudRain, CloudSnow, Wind, Loader } from 'lucide-react';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useSettings } from './SettingsContext';
import { classifyRoadType } from './roadTypeUtils';
import { useTrafficState } from '../redux/storeHooks';
const getFinnishRegionForCoordinates = (lat, lon) => {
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
/* c8 ignore start */
const fetchFmiAlertsForRegion = async (regionName) => {
    try {
        const response = await fetch('https://alerts.fmi.fi/cap/feed/atom_en-GB.xml');
        if (!response.ok) {
            throw new Error('Failed to fetch FMI alerts');
        }
        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'application/xml');
        const entries = Array.from(xml.getElementsByTagName('entry'));
        const regionAlerts = [];
        const allAlerts = [];
        const regionLower = regionName.toLowerCase();
        for (const entry of entries) {
            const contentNode = entry.getElementsByTagName('content')[0];
            if (!contentNode)
                continue;
            const alertNode = contentNode.getElementsByTagName('alert')[0] ||
                contentNode.getElementsByTagName('cap:alert')[0];
            if (!alertNode)
                continue;
            const infoNodes = alertNode.getElementsByTagName('info');
            if (!infoNodes || infoNodes.length === 0)
                continue;
            let chosenInfo = null;
            for (const info of Array.from(infoNodes)) {
                const langNode = info.getElementsByTagName('language')[0];
                const lang = langNode?.textContent?.trim();
                if (lang === 'en-GB') {
                    chosenInfo = info;
                    break;
                }
            }
            if (!chosenInfo)
                chosenInfo = infoNodes[0];
            if (!chosenInfo)
                continue;
            const severityText = chosenInfo.getElementsByTagName('severity')[0]?.textContent?.trim() || '';
            const eventText = chosenInfo.getElementsByTagName('event')[0]?.textContent?.trim() || '';
            const headlineText = chosenInfo.getElementsByTagName('headline')[0]?.textContent?.trim() || '';
            const descriptionText = chosenInfo.getElementsByTagName('description')[0]?.textContent?.trim() || '';
            let eventCode;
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
            for (const area of Array.from(areaNodes)) {
                const areaDescNode = area.getElementsByTagName('areaDesc')[0];
                const areaDesc = (areaDescNode?.textContent || '').trim();
                if (!areaDesc)
                    continue;
                const areaLower = areaDesc.toLowerCase();
                if (areaLower.includes(regionLower)) {
                    coversRegion = true;
                }
            }
            let color = 'yellow';
            const sevLower = severityText.toLowerCase();
            if (sevLower === 'extreme' || sevLower === 'severe')
                color = 'red';
            else if (sevLower === 'minor')
                color = 'green';
            const pieces = [];
            if (eventText)
                pieces.push(eventText);
            if (headlineText && headlineText !== eventText)
                pieces.push(headlineText);
            if (descriptionText)
                pieces.push(descriptionText);
            const fullText = pieces.join(' – ');
            const trimmedText = fullText.length > 300 ? fullText.slice(0, 297) + '...' : fullText;
            const alertObj = {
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
        console.log(`FMI alerts: total=${allAlerts.length}, matching region '${regionName}'=${regionAlerts.length}`);
        if (regionAlerts.length > 0) {
            return regionAlerts;
        }
        return allAlerts;
    }
    catch (err) {
        console.error('Error fetching/parsing FMI alerts:', err);
        return [];
    }
};
const fetchFmiPointForecast = async (lat, lon) => {
    try {
        const snap = (n) => Math.round(n / 0.025) * 0.025;
        const url = `https://opendata.fmi.fi/wfs?` +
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
        const elements = Array.from(xml.getElementsByTagName('BsWfs:BsWfsElement')) ??
            Array.from(xml.getElementsByTagName('BsWfsElement'));
        if (elements.length === 0) {
            console.warn('No BsWfs:BsWfsElement in FMI MEPS response');
            return null;
        }
        let latestTemperature;
        let latestWindSpeed;
        let latestPhenomenonCode;
        let latestTime;
        for (const el of elements) {
            const nameNode = el.getElementsByTagName('BsWfs:ParameterName')[0] ||
                el.getElementsByTagName('ParameterName')[0];
            const valueNode = el.getElementsByTagName('BsWfs:ParameterValue')[0] ||
                el.getElementsByTagName('ParameterValue')[0];
            const timeNode = el.getElementsByTagName('BsWfs:Time')[0] || el.getElementsByTagName('Time')[0];
            const paramName = nameNode?.textContent || '';
            const paramValue = valueNode?.textContent || '';
            const time = timeNode?.textContent || '';
            if (!paramName || !paramValue)
                continue;
            if (paramName === 'temperature') {
                latestTemperature = parseFloat(paramValue);
                latestTime = time;
            }
            else if (paramName === 'windspeedms') {
                latestWindSpeed = parseFloat(paramValue);
                latestTime = time;
            }
            else if (paramName === 'WeatherSymbol3') {
                latestPhenomenonCode = paramValue;
                latestTime = time;
            }
        }
        if (latestTemperature === undefined &&
            latestWindSpeed === undefined &&
            latestPhenomenonCode === undefined) {
            console.warn('FMI MEPS point forecast: no usable parameters for this location');
            return null;
        }
        return {
            temperature: latestTemperature,
            windSpeed: latestWindSpeed,
            phenomenonCode: latestPhenomenonCode,
            timestamp: latestTime,
        };
    }
    catch (err) {
        console.error('Error fetching/parsing FMI MEPS point forecast:', err);
        return null;
    }
};
const InfoTooltip = ({ text }) => (_jsxs("span", { className: "relative inline-flex ml-1 group", children: [_jsx(Info, { className: "w-4 h-4 text-slate-400 cursor-pointer" }), _jsx("span", { className: "pointer-events-none absolute z-30 top-6 right-0 w-64 rounded-lg bg-slate-900/95 border border-slate-700 px-3 py-2 text-[11px] leading-relaxed text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg", children: text })] }));
const TrafficWeatherDashboard = () => {
    const { theme, temperatureUnit, notificationType, locationEnabled } = useSettings();
    const [searchLocation, setSearchLocation] = useTrafficState('searchLocation');
    const [selectedCamera, setSelectedCamera] = useTrafficState('selectedCamera');
    const [roadType, setRoadType] = useTrafficState('roadType');
    const [conditions, setConditions] = useTrafficState('conditions');
    const [weatherData, setWeatherData] = useTrafficState('weatherData');
    const [alerts, setAlerts] = useTrafficState('alerts');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useTrafficState('error');
    const [currentTempC, setCurrentTempC] = useTrafficState('currentTempC');
    const [cameraStations, setCameraStations] = useTrafficState('cameraStations');
    const [cameraPresets, setCameraPresets] = useTrafficState('cameraPresets');
    const [currentCameraImage, setCurrentCameraImage] = useTrafficState('currentCameraImage');
    const [cameraLoading, setCameraLoading] = useState(false);
    const [lastImageUpdate, setLastImageUpdate] = useTrafficState('lastImageUpdate');
    const [selectedCameraLocation, setSelectedCameraLocation] = useTrafficState('selectedCameraLocation');
    const [nearestWeatherStation, setNearestWeatherStation] = useTrafficState('nearestWeatherStation');
    const [selectedRegion, setSelectedRegion] = useTrafficState('selectedRegion');
    const [fmiPointData, setFmiPointData] = useTrafficState('fmiPointData');
    const [selectedAlertType, setSelectedAlertType] = useTrafficState('selectedAlertType');
    const [toast, setToast] = useTrafficState('toast');
    const [lastDetectedCondition, setLastDetectedCondition] = useTrafficState('lastDetectedCondition');
    const [cameraSort, setCameraSort] = useTrafficState('cameraSort');
    const unitSymbol = temperatureUnit === 'celsius' ? '°C' : '°F';
    const formatTemp = (tempC) => {
        if (tempC === undefined || tempC === null || isNaN(tempC))
            return '-';
        if (temperatureUnit === 'celsius')
            return `${Math.round(tempC)}°C`;
        return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    };
    const convertTempNumber = (tempC) => temperatureUnit === 'celsius' ? tempC : (tempC * 9) / 5 + 32;
    const showToast = (message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => {
            setToast(toast?.message === message ? null : toast);
        }, 4000);
    };
    const notificationStrategies = {
        push: async (message, showToast) => {
            if (typeof window === 'undefined' || !('Notification' in window)) {
                // Fallback if Notifications are not supported
                showToast(message, 'info');
                return;
            }
            if (Notification.permission === 'granted') {
                new Notification('Live camera updated', { body: message });
            }
            else {
                // If not granted, just use in-dashboard toast
                showToast('Browser has blocked or not granted push notifications. Showing message in the dashboard instead.', 'warning');
                showToast(message, 'success');
            }
        },
        toast: async (message, showToast) => {
            showToast(message, 'success');
        },
        email: async (message, showToast) => {
            try {
                const res = await fetch('http://localhost:8080/api/email/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        recipient: 'navinduamerasinghe@gmail.com',
                        subject: 'Smart Road Weather Dashboard notification',
                        body: message,
                    }),
                });
                if (!res.ok) {
                    throw new Error(`Email API error: ${res.status}`);
                }
                showToast('Notification sent via email.', 'success');
            }
            catch (err) {
                console.error('Error sending email notification', err);
                showToast('Could not send email notification. Check the email service.', 'warning');
            }
        },
    };
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371;
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
                Math.cos((lat2 * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };
    const fetchNearestWeatherStation = async (lat, lon, regionName) => {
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
            let nearestStation = null;
            let minDistance = Infinity;
            stationsData.features.forEach((feature) => {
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
                const weatherResponse = await fetch(`https://tie.digitraffic.fi/api/weather/v1/stations/${nearestStation.id}/data`, {
                    headers: {
                        'Digitraffic-User': 'TrafficWeatherDashboard/1.0',
                        'Accept-Encoding': 'gzip',
                    },
                });
                if (weatherResponse.ok) {
                    const weatherData = await weatherResponse.json();
                    const sensorData = {};
                    if (weatherData.sensorValues) {
                        weatherData.sensorValues.forEach((sensor) => {
                            if (typeof sensor.sensorValue === 'number') {
                                sensorData[sensor.name] = sensor.sensorValue;
                            }
                        });
                    }
                    const stationWithWeather = {
                        ...nearestStation,
                        roadTemperature: sensorData['TIE_1'] ?? sensorData['ILMA'],
                        airTemperature: sensorData['ILMA'],
                        windSpeed: sensorData['TUULI'] ?? sensorData['KESKITUULI'],
                        humidity: sensorData['KOSTEUS'],
                        precipitation: sensorData['SADEMAARA_1H'],
                        visibility: sensorData['NÄKYVYYS'],
                    };
                    setNearestWeatherStation(stationWithWeather);
                    const region = regionName ||
                        getFinnishRegionForCoordinates(stationWithWeather.lat, stationWithWeather.lon);
                    setSelectedRegion(region || null);
                    if (region) {
                        const fmiAlerts = await fetchFmiAlertsForRegion(region);
                        setAlerts(fmiAlerts);
                        setSelectedAlertType('all');
                        showToast(`Updated FMI alerts for ${region} (${fmiAlerts.length} active warning${fmiAlerts.length === 1 ? '' : 's'}).`, 'info');
                    }
                    else {
                        setAlerts([]);
                    }
                    const pointData = await fetchFmiPointForecast(stationWithWeather.lat, stationWithWeather.lon);
                    setFmiPointData(pointData);
                }
            }
        }
        catch (err) {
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
            const stations = data.features
                .filter((feature) => feature.properties.presets && feature.properties.presets.length > 0)
                .map((feature) => ({
                id: String(feature.id),
                name: feature.properties.name || feature.properties.names?.fi || 'Unknown',
                lat: feature.geometry.coordinates[1],
                lon: feature.geometry.coordinates[0],
                presets: feature.properties.presets.map((preset) => ({
                    id: String(preset.id),
                    presentationName: preset.presentationName || 'Camera View',
                    imageUrl: `https://weathercam.digitraffic.fi/${preset.id}.jpg`,
                    stationId: String(feature.id),
                })),
            }))
                .slice(0, 200);
            setCameraStations(stations);
            const allPresets = [];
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
        }
        catch (err) {
            console.error('Error fetching camera stations:', err);
        }
    };
    const loadCameraImage = async (cameraId) => {
        if (!cameraId)
            return;
        setCameraLoading(true);
        try {
            const imageUrl = `https://weathercam.digitraffic.fi/${cameraId}.jpg?t=${Date.now()}`;
            setCurrentCameraImage(imageUrl);
            setLastImageUpdate(new Date());
        }
        catch (err) {
            console.error('Error loading camera image:', err);
        }
        finally {
            setCameraLoading(false);
        }
    };
    const fetchWeatherData = async (location) => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=61.4978&longitude=23.7610&current=temperature_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=1`);
            if (!response.ok) {
                throw new Error('Failed to fetch weather data');
            }
            const data = await response.json();
            setCurrentTempC(data.current.temperature_2m);
            const currentHour = new Date().getHours();
            const forecastData = [];
            for (let i = 0; i < 4; i++) {
                const hourIndex = currentHour + i;
                if (hourIndex < data.hourly.temperature_2m.length) {
                    const tempC = Math.round(data.hourly.temperature_2m[hourIndex]);
                    const weatherCode = data.hourly.weather_code[hourIndex];
                    const time = new Date(data.hourly.time[hourIndex]);
                    forecastData.push({
                        temp: `${tempC}°C`,
                        tempValue: tempC,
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
        }
        catch (err) {
            setError('Unable to fetch weather data');
            console.error(err);
            setWeatherData([
                { temp: '18°C', time: '12:00', condition: 'Clear', icon: 'sun', tempValue: 18 },
                { temp: '18°C', time: '13:00', condition: 'Clear', icon: 'sun', tempValue: 18 },
                { temp: '19°C', time: '14:00', condition: 'Clear', icon: 'sun', tempValue: 19 },
                { temp: '19°C', time: '15:00', condition: 'Clear', icon: 'sun', tempValue: 19 },
            ]);
        }
        finally {
            setLoading(false);
        }
    };
    const requestNotificationPermission = async () => {
        if (typeof window === 'undefined')
            return false;
        if (!('Notification' in window))
            return false;
        if (Notification.permission === 'granted')
            return true;
        if (Notification.permission === 'denied')
            return false;
        const result = await Notification.requestPermission();
        return result === 'granted';
    };
    const sendCameraUpdateNotification = async () => {
        const stationName = nearestWeatherStation?.name;
        const message = stationName
            ? `Live camera near ${stationName} was refreshed.`
            : 'The live camera image was refreshed.';
        const key = notificationType === 'push'
            ? 'push'
            : notificationType === 'email'
                ? 'email'
                : 'toast';
        await notificationStrategies[key](message, showToast);
    };
    const sendConditionChangeNotification = async (message) => {
        const key = notificationType === 'push'
            ? 'push'
            : notificationType === 'email'
                ? 'email'
                : 'toast';
        await notificationStrategies[key](message, showToast);
    };
    const handleCameraReloadClick = async () => {
        if (!selectedCamera)
            return;
        await loadCameraImage(selectedCamera);
        const station = cameraStations.find((s) => s.presets.some((p) => p.id === selectedCamera));
        if (station) {
            const regionFromCamera = getFinnishRegionForCoordinates(station.lat, station.lon);
            await fetchNearestWeatherStation(station.lat, station.lon, regionFromCamera || undefined);
        }
        await sendCameraUpdateNotification();
    };
    const getWeatherCondition = (code) => {
        if (code === 0)
            return 'Clear';
        if (code <= 3)
            return 'Partly Cloudy';
        if (code <= 48)
            return 'Foggy';
        if (code <= 67)
            return 'Rainy';
        if (code <= 77)
            return 'Snowy';
        if (code <= 82)
            return 'Rain Showers';
        return 'Stormy';
    };
    const getWeatherIcon = (code) => {
        if (code === 0)
            return 'sun';
        if (code <= 3)
            return 'cloud';
        if (code <= 67)
            return 'rain';
        if (code <= 77)
            return 'snow';
        return 'wind';
    };
    const renderWeatherIcon = (iconType) => {
        switch (iconType) {
            case 'sun':
                return _jsx(Sun, { className: "w-8 h-8 text-amber-300" });
            case 'cloud':
                return _jsx(Cloud, { className: "w-8 h-8 text-slate-300" });
            case 'rain':
                return _jsx(CloudRain, { className: "w-8 h-8 text-sky-300" });
            case 'snow':
                return _jsx(CloudSnow, { className: "w-8 h-8 text-cyan-200" });
            case 'wind':
                return _jsx(Wind, { className: "w-8 h-8 text-slate-300" });
            default:
                return _jsx(Sun, { className: "w-8 h-8 text-amber-300" });
        }
    };
    const handleLocationSearch = () => {
        fetchWeatherData(searchLocation);
        showToast(`Location search applied. Cameras and alerts are filtered using "${searchLocation || 'N/A'}".`, 'info');
    };
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleLocationSearch();
        }
    };
    const getDetectedCondition = () => {
        if (!nearestWeatherStation && !fmiPointData)
            return null;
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
    const alertMatchesCondition = (alert, cond) => {
        if (cond === 'Clear') {
            return true;
        }
        const text = ((alert.text || '') + ' ' + (alert.eventName || '')).toLowerCase();
        if (cond === 'Icy') {
            return (text.includes('ice') ||
                text.includes('icy') ||
                text.includes('slippery') ||
                text.includes('freezing'));
        }
        if (cond === 'Snowy') {
            return (text.includes('snow') ||
                text.includes('blizzard') ||
                text.includes('snowfall') ||
                text.includes('snowstorm'));
        }
        if (cond === 'Wet') {
            return (text.includes('rain') ||
                text.includes('shower') ||
                text.includes('thunderstorm') ||
                text.includes('flood') ||
                text.includes('wet'));
        }
        return true;
    };
    const getFilteredCameraPresets = () => {
        const locTerm = searchLocation.trim().toLowerCase();
        const filtered = cameraPresets.filter((preset) => {
            const text = preset.presentationName.toLowerCase();
            const station = cameraStations.find((s) => s.id === preset.stationId);
            const stationType = station ? classifyRoadType(station.name) : 'Local Roads';
            const matchesRoadType = stationType === roadType;
            const matchesLocation = locTerm === '' ? true : text.includes(locTerm);
            return matchesRoadType && matchesLocation;
        });
        const sorted = [...filtered].sort((a, b) => {
            if (cameraSort === 'name') {
                return a.presentationName.localeCompare(b.presentationName);
            }
            return a.id.localeCompare(b.id);
        });
        return sorted;
    };
    const filteredCameraPresets = getFilteredCameraPresets();
    const detectedCondition = getDetectedCondition();
    const noCamerasMatchFilters = cameraPresets.length > 0 && filteredCameraPresets.length === 0;
    useEffect(() => {
        fetchWeatherData(searchLocation);
        fetchCameraStations();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        if (selectedCamera && cameraStations.length > 0) {
            loadCameraImage(selectedCamera);
            const station = cameraStations.find((s) => s.presets.some((p) => p.id === selectedCamera));
            if (station) {
                setSelectedCameraLocation({ lat: station.lat, lon: station.lon });
                const regionFromCamera = getFinnishRegionForCoordinates(station.lat, station.lon);
                setSelectedRegion(regionFromCamera || null);
                fetchNearestWeatherStation(station.lat, station.lon, regionFromCamera || undefined);
            }
            const interval = setInterval(() => {
                loadCameraImage(selectedCamera);
            }, 60000);
            return () => clearInterval(interval);
        }
        else {
            setNearestWeatherStation(null);
            setSelectedCameraLocation(null);
            setSelectedRegion(null);
            setAlerts([]);
            setFmiPointData(null);
            setSelectedAlertType('all');
            setCurrentCameraImage('');
        }
    }, [selectedCamera, cameraStations]);
    useEffect(() => {
        const filtered = getFilteredCameraPresets();
        if (filtered.length === 0) {
            if (selectedCamera !== '') {
                setSelectedCamera('');
            }
            if (cameraPresets.length > 0) {
                showToast('No cameras match the current filters. Try another road type or clear the search fields.', 'warning');
            }
        }
        else if (!filtered.some((p) => p.id === selectedCamera)) {
            setSelectedCamera(filtered[0].id);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchLocation, cameraPresets, roadType, cameraSort]);
    useEffect(() => {
        if (!detectedCondition)
            return;
        if (lastDetectedCondition !== detectedCondition) {
            if (lastDetectedCondition) {
                const message = `Detected road condition near ${nearestWeatherStation?.name || 'the selected camera'} updated: ${detectedCondition}.`;
                // Use the same strategy system (push / email / toast)
                sendConditionChangeNotification(message);
            }
            setLastDetectedCondition(detectedCondition);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [detectedCondition]);
    const alertTypeOptions = Array.from(new Map(alerts.map((a) => {
        const value = a.eventCode || a.eventName || 'other';
        const label = a.eventName || a.eventCode || 'Other';
        return [value, label];
    })).entries());
    const alertsFilteredByType = alerts.filter((alert) => {
        if (selectedAlertType === 'all')
            return true;
        const value = alert.eventCode || alert.eventName;
        return value === selectedAlertType;
    });
    const alertsFilteredByTypeAndCondition = alertsFilteredByType.filter((alert) => alertMatchesCondition(alert, conditions));
    const alertsToShow = alertsFilteredByTypeAndCondition.length > 0
        ? alertsFilteredByTypeAndCondition
        : alertsFilteredByType.length > 0
            ? alertsFilteredByType
            : alerts;
    const defaultAlert = {
        color: 'green',
        severity: 'info',
        eventName: 'No active FMI warnings',
        text: 'There are currently no active FMI weather warnings for this region. Normal caution is still advised while driving.',
    };
    const displayAlerts = alertsToShow.length > 0 ? alertsToShow : [defaultAlert];
    const baselineTempLabel = currentTempC !== null ? formatTemp(currentTempC) : '';
    const notificationModeLabel = notificationType === 'push'
        ? 'Push On (browser + in-dashboard)'
        : notificationType === 'email'
            ? 'Email On (email + in-dashboard)'
            : 'Push Off (in-dashboard only)';
    const notificationBadgeLabel = notificationType === 'push'
        ? 'Push: ON'
        : notificationType === 'email'
            ? 'Email: ON'
            : 'Push: OFF';
    const notificationBadgeClasses = notificationType === 'push'
        ? 'bg-emerald-500/10 border-emerald-400 text-emerald-300'
        : notificationType === 'email'
            ? 'bg-sky-500/10 border-sky-400 text-sky-300'
            : 'bg-slate-800 border-slate-600 text-slate-300';
    return (_jsxs("div", { className: `h-full w-full px-4 py-6 sm:px-6 lg:px-10  overflow-y-auto ${theme === 'dark'
            ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'
            : 'bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300'}`, children: [toast && (_jsx("div", { className: `fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border shadow-lg text-sm ${toast.type === 'success'
                    ? 'bg-emerald-600/90 border-emerald-400 text-white'
                    : toast.type === 'warning'
                        ? 'bg-amber-500/90 border-amber-300 text-slate-950'
                        : 'bg-slate-800/95 border-slate-600 text-slate-50'}`, children: toast.message })), _jsxs("div", { className: "w-full space-y-6", children: [_jsxs("div", { className: "flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-4xl text-slate-400 mt-1", children: "Smart Road Weather & Traffic Pred Dashboard" }), _jsx("p", { className: "text-sm text-slate-400 mt-1", children: "Live road cameras, road weather, and official FMI warnings for Finnish regions." })] }), selectedRegion && (_jsxs("div", { className: "inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900/70 border border-slate-700 shadow-sm", children: [_jsx("span", { className: "h-2 w-2 rounded-full bg-emerald-400 animate-pulse" }), _jsxs("span", { className: "text-xs text-slate-300", children: ["Focusing on region:\u00A0", _jsx("span", { className: "font-semibold text-slate-100", children: selectedRegion })] })] }))] }), !locationEnabled ? (_jsxs("div", { className: "mt-6 max-w-3xl mx-auto border border-slate-700 rounded-2xl bg-slate-900/80 p-8 text-center", children: [_jsx("h2", { className: "text-xl font-semibold text-slate-50 mb-3", children: "Location is turned off" }), _jsxs("p", { className: "text-sm text-slate-300 mb-4", children: ["To use the Smart Road Weather & Traffic dashboard with live camera context and region-based warnings, turn", ' ', _jsx("span", { className: "font-semibold", children: "Location" }), " ON in the", ' ', _jsx("span", { className: "font-semibold", children: "Settings and Personalization" }), " panel."] }), _jsx("p", { className: "text-xs text-slate-500", children: "Once enabled, this view will automatically update to show road-weather information and alerts based on your chosen camera area and FMI data." })] })) : (_jsxs("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-6", children: [_jsxs("div", { className: "bg-slate-900/70 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-sm p-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("h2", { className: "text-lg font-semibold text-slate-50 flex items-center gap-2", children: [_jsx("span", { className: "inline-flex h-8 w-8 rounded-full bg-sky-500/10 items-center justify-center", children: _jsx(Wind, { className: "h-4 w-4 text-sky-400" }) }), "Live Traffic & Road Conditions", _jsx(InfoTooltip, { text: "Search by location, pick a road type and set the expected road condition. The live camera list and warnings adapt to your choices so you can focus on one area at a time." })] }), baselineTempLabel && (_jsxs("span", { className: "text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700", children: ["Tampere baseline:", ' ', _jsx("span", { className: "font-semibold", children: baselineTempLabel })] }))] }), _jsx("div", { className: "mb-4", children: _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", placeholder: "Search location (e.g. Tampere, Helsinki)...", value: searchLocation, onChange: (e) => setSearchLocation(e.target.value), onKeyPress: handleKeyPress, className: "w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition" }), _jsx("span", { className: "absolute right-3 top-2.5 text-[11px] text-slate-500", children: "Press Enter to apply" })] }) }), _jsxs("div", { className: "mb-4 border border-slate-800 rounded-2xl p-4 bg-slate-900/70", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("div", { className: "flex items-center gap-1", children: _jsxs("h3", { className: "text-sm font-medium text-slate-100 flex items-center gap-1", children: ["Live Camera", _jsx(InfoTooltip, { text: "The live image only appears when a camera is available for your selected road type and filters. If no image is shown, try changing road type or clearing the search fields." })] }) }), _jsxs("div", { className: "flex items-center gap-2", children: [roadType && (_jsx("span", { className: "text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700", children: roadType })), _jsx("span", { className: "text-[10px] px-2 py-0.5 rounded-full border " +
                                                                    notificationBadgeClasses, children: notificationBadgeLabel }), _jsxs("button", { type: "button", onClick: handleCameraReloadClick, className: "text-[11px] px-3 py-1 rounded-full bg-slate-800 border border-slate-600 \r\n       text-slate-100 hover:bg-slate-700 hover:border-sky-500 \r\n       flex items-center gap-1 transition", disabled: !selectedCamera || cameraLoading, children: [cameraLoading && (_jsx(Loader, { className: "w-3 h-3 animate-spin text-slate-200" })), _jsx("span", { children: "Reload" })] })] })] }), _jsxs("div", { className: "bg-black rounded-xl overflow-hidden relative border border-slate-800", children: [cameraLoading && (_jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-slate-950/70 z-10 backdrop-blur-sm", children: _jsx(Loader, { className: "w-7 h-7 animate-spin text-slate-100" }) })), currentCameraImage ? (_jsx("img", { src: currentCameraImage, alt: "Live camera feed", className: "w-full h-auto max-h-[260px] object-cover", onError: (e) => {
                                                            console.error('Image load error');
                                                            e.currentTarget.src =
                                                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Crect width='400' height='250' fill='%23000'/%3E%3Ctext x='200' y='125' text-anchor='middle' fill='%23777' font-size='14'%3ECamera Unavailable%3C/text%3E%3C/svg%3E";
                                                        } })) : (_jsx("div", { className: "w-full h-[220px] flex items-center justify-center text-slate-500 text-xs px-4 text-center", children: noCamerasMatchFilters
                                                            ? 'No cameras match the current road type and search filters. Try another road type or clear the filters.'
                                                            : 'Select a camera from the list to view the live feed.' }))] }), lastImageUpdate && (_jsxs("p", { className: "text-[11px] text-slate-400 text-center mt-2", children: ["Last updated:", ' ', _jsxs("span", { className: "font-mono", children: [lastImageUpdate.toLocaleDateString(), ' ', lastImageUpdate.toLocaleTimeString()] })] }))] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { className: "border border-slate-700 rounded-2xl p-5 bg-slate-900/70", children: [_jsx("h4", { className: "font-semibold mb-4 text-center text-slate-100 text-xl", children: "Location details" }), _jsx("p", { className: "text-lg text-slate-300 text-center leading-relaxed", children: nearestWeatherStation ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "font-bold text-slate-50 text-xl", children: nearestWeatherStation.name }), selectedRegion && (_jsxs(_Fragment, { children: [_jsx("br", {}), "Region:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: selectedRegion })] })), nearestWeatherStation.roadTemperature !== undefined && (_jsxs(_Fragment, { children: [_jsx("br", {}), "Road:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: formatTemp(nearestWeatherStation.roadTemperature) })] })), nearestWeatherStation.airTemperature !== undefined && (_jsxs(_Fragment, { children: [_jsx("br", {}), "Air:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: formatTemp(nearestWeatherStation.airTemperature) })] })), fmiPointData && (_jsxs(_Fragment, { children: [_jsx("br", {}), "FMI forecast temp:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: fmiPointData.temperature !== undefined
                                                                                ? formatTemp(fmiPointData.temperature)
                                                                                : '-' }), fmiPointData.windSpeed !== undefined && (_jsxs(_Fragment, { children: [_jsx("br", {}), "FMI wind:", ' ', _jsxs("span", { className: "font-semibold text-slate-100 text-lg", children: [fmiPointData.windSpeed.toFixed(1), " m/s"] })] }))] }))] })) : (_jsxs(_Fragment, { children: ["Location: ", searchLocation || 'N/A', baselineTempLabel && (_jsxs(_Fragment, { children: [_jsx("br", {}), "Current baseline:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: baselineTempLabel })] }))] })) }), selectedCameraLocation && (_jsxs("p", { className: "text-base text-slate-500 text-center mt-3", children: ["Lat: ", selectedCameraLocation.lat.toFixed(3), ", Lon:", ' ', selectedCameraLocation.lon.toFixed(3)] })), fmiPointData?.timestamp && (_jsxs("p", { className: "text-base text-slate-500 text-center mt-2", children: ["FMI time:", ' ', new Date(fmiPointData.timestamp).toLocaleTimeString()] })), nearestWeatherStation && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "mt-4 text-center", children: [_jsxs("span", { className: "inline-flex items-center justify-center px-3 py-1 rounded-full border border-slate-600 bg-slate-800 mr-2 text-slate-200 text-base", children: ["Selected:\u00A0", _jsx("span", { className: "font-semibold text-lg", children: conditions })] }), detectedCondition && (_jsxs("span", { className: 'inline-flex items-center justify-center px-3 py-1 rounded-full border text-base ' +
                                                                            (detectedCondition === conditions
                                                                                ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                                                                                : 'border-amber-400 text-amber-300 bg-amber-500/10'), children: ["Detected:\u00A0", _jsx("span", { className: "font-semibold text-lg", children: detectedCondition })] }))] }), _jsxs("div", { className: "mt-4 text-center text-base text-slate-400 leading-relaxed space-y-2", children: [_jsxs("div", { children: ["Road type:\u00A0", _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: roadType })] }), _jsxs("div", { children: ["Alert filter:\u00A0", _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: selectedAlertType === 'all'
                                                                                    ? 'All types'
                                                                                    : selectedAlertType })] })] })] }))] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "border border-slate-700 rounded-2xl p-6 bg-slate-900/80", children: [_jsxs("label", { className: "block text-lg font-semibold text-slate-200 mb-3 flex items-center gap-1", children: ["Live camera", _jsx(InfoTooltip, { text: "Filter the camera list using the location search at the top and choose how the list is ordered here." })] }), _jsxs("div", { className: "flex items-center justify-between gap-3 mb-4", children: [_jsxs("span", { className: "text-xs text-slate-400", children: ["Cameras available for ", roadType.toLowerCase(), ": \u00A0", _jsx("span", { className: "font-semibold text-slate-100", children: filteredCameraPresets.length })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xs text-slate-500", children: "Order by:" }), _jsxs("select", { value: cameraSort, onChange: (e) => setCameraSort(e.target.value), className: "px-3 py-1.5 text-xs rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500", children: [_jsx("option", { value: "name", children: "Station name" }), _jsx("option", { value: "id", children: "Preset ID" })] })] })] }), _jsx("select", { value: selectedCamera, onChange: (e) => setSelectedCamera(e.target.value), className: "w-full px-5 py-3 rounded-xl bg-slate-950 border border-slate-700 \r\n                 text-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500", disabled: cameraPresets.length === 0, children: cameraPresets.length === 0 ? (_jsx("option", { className: "text-xl", children: "Loading cameras..." })) : filteredCameraPresets.length === 0 ? (_jsx("option", { className: "text-xl", children: "No cameras match filters" })) : (filteredCameraPresets.map((preset) => (_jsx("option", { value: preset.id, className: "text-xl", children: preset.presentationName }, preset.id)))) }), noCamerasMatchFilters && (_jsxs("p", { className: "mt-2 text-xs text-amber-300", children: ["No cameras found for ", roadType.toLowerCase(), " with the current search terms. Try a different road type or clear filters."] })), _jsxs("p", { className: "mt-3 text-base text-slate-400", children: ["Showing cameras on:", ' ', _jsx("span", { className: "font-semibold text-slate-100 text-lg", children: roadType })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-5", children: [_jsxs("div", { className: "border border-slate-700 rounded-2xl p-5 bg-slate-900/80", children: [_jsxs("label", { className: "block text-lg font-semibold text-slate-200 mb-3 flex items-center justify-between mt-2", children: [_jsxs("span", { className: "flex flex-col leading-tight", children: ["Road", _jsx("span", { children: "type" })] }), _jsx(InfoTooltip, { text: "Choose whether to show cameras on highways, local roads or city streets. Only existing cameras for that category are listed, which may temporarily hide the live image until you select a matching camera." })] }), _jsxs("select", { value: roadType, onChange: (e) => setRoadType(e.target.value), className: "w-full px-5 py-3 rounded-xl bg-slate-950 border border-slate-700 \r\n                   text-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500", children: [_jsx("option", { value: "Highways", className: "text-xl", children: "Highways" }), _jsx("option", { value: "Local Roads", className: "text-xl", children: "Local Roads" }), _jsx("option", { value: "City Streets", className: "text-xl", children: "City Streets" })] })] }), _jsxs("div", { className: "border border-slate-700 rounded-2xl p-5 bg-slate-900/80", children: [_jsxs("label", { className: "block text-lg font-semibold text-slate-200 mb-3 flex items-center gap-1", children: ["Road Conditions", _jsx(InfoTooltip, { text: "Use this to focus on icy, wet or snowy warnings. The 'Detected' condition is derived from Digitraffic sensors and FMI model data near the selected camera." })] }), _jsxs("select", { value: conditions, onChange: (e) => setConditions(e.target.value), className: "w-full px-5 py-3 rounded-xl bg-slate-950 border border-slate-700 \r\n                   text-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500", children: [_jsx("option", { value: "Icy", className: "text-xl", children: "Icy" }), _jsx("option", { value: "Clear", className: "text-xl", children: "Clear" }), _jsx("option", { value: "Wet", className: "text-xl", children: "Wet" }), _jsx("option", { value: "Snowy", className: "text-xl", children: "Snowy" })] })] })] })] })] })] }), _jsxs("div", { className: "bg-slate-900/70 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-sm p-6", children: [_jsx("div", { className: "flex items-center justify-between mb-4", children: _jsxs("h2", { className: "text-lg font-semibold text-slate-50 flex items-center gap-2", children: [_jsx("span", { className: "inline-flex h-8 w-8 rounded-full bg-emerald-500/10 items-center justify-center", children: _jsx(Sun, { className: "h-4 w-4 text-emerald-300" }) }), "Weather Forecast & Alerts"] }) }), _jsx("div", { className: "border border-slate-800 rounded-2xl p-4 mb-4 bg-slate-950/60", children: loading ? (_jsxs("div", { className: "flex items-center justify-center py-7 text-slate-300", children: [_jsx(Loader, { className: "w-6 h-6 animate-spin mr-2" }), "Loading weather data..."] })) : error ? (_jsx("div", { className: "text-center text-rose-400 text-sm py-4", children: error })) : (_jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: weatherData.map((item, index) => {
                                                const isNow = index === 0;
                                                const tempDisplay = item.tempValue !== undefined
                                                    ? Math.round(convertTempNumber(item.tempValue))
                                                    : parseInt(item.temp, 10);
                                                return (_jsxs("div", { className: `relative border rounded-xl p-3 flex flex-col items-center ${isNow
                                                        ? 'border-emerald-400 bg-emerald-500/10 shadow-lg'
                                                        : 'border-slate-800 bg-slate-900/80'}`, children: [isNow && (_jsx("span", { className: "absolute top-1 right-2 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-semibold", children: "NOW" })), renderWeatherIcon(item.icon), _jsxs("div", { className: "text-base font-semibold mt-2 text-slate-50", children: [tempDisplay, unitSymbol] }), _jsx("div", { className: "text-xs text-slate-400", children: item.time })] }, index));
                                            }) })) }), _jsxs("div", { className: "border border-slate-800 rounded-2xl p-5 mb-4 bg-slate-950/60", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsxs("h3", { className: "text-lg font-semibold text-slate-100 flex items-center gap-1", children: ["FMI Road Weather (Point Forecast)", _jsx(InfoTooltip, { text: "FMI MEPS surface forecast for the area around the selected camera. This is model-based and complements the Digitraffic road station measurements." })] }), _jsx("span", { className: "text-sm text-slate-500 uppercase tracking-wide", children: "FMI MEPS Surface" })] }), _jsx("p", { className: "text-base text-slate-400 mb-4", children: "Live model-based forecast for the selected camera\u2019s area." }), selectedCamera && nearestWeatherStation && fmiPointData ? (_jsxs("div", { className: "grid grid-cols-3 gap-3 text-base", children: [_jsxs("div", { className: "border border-slate-800 rounded-xl p-3 text-center bg-slate-900/80", children: [_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Region" }), _jsx("div", { className: "font-semibold text-slate-50 text-lg", children: selectedRegion || 'N/A' })] }), _jsxs("div", { className: "border border-slate-800 rounded-xl p-3 text-center bg-slate-900/80", children: [_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Temperature" }), _jsx("div", { className: "font-semibold text-slate-50 text-lg", children: fmiPointData.temperature !== undefined
                                                                    ? formatTemp(fmiPointData.temperature)
                                                                    : '-' })] }), _jsxs("div", { className: "border border-slate-800 rounded-xl p-3 text-center bg-slate-900/80", children: [_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Wind speed" }), _jsx("div", { className: "font-semibold text-slate-50 text-lg", children: fmiPointData.windSpeed !== undefined
                                                                    ? `${fmiPointData.windSpeed.toFixed(1)} m/s`
                                                                    : '-' })] }), _jsxs("div", { className: "border border-slate-800 rounded-xl p-3 text-center bg-slate-900/80 col-span-2", children: [_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Weather symbol code" }), _jsx("div", { className: "font-semibold text-slate-50 text-lg", children: fmiPointData.phenomenonCode || '-' })] }), _jsxs("div", { className: "border border-slate-800 rounded-xl p-3 text-center bg-slate-900/80", children: [_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Valid time" }), _jsx("div", { className: "font-mono text-sm text-slate-100", children: fmiPointData.timestamp
                                                                    ? new Date(fmiPointData.timestamp).toLocaleTimeString()
                                                                    : '-' })] })] })) : (_jsx("div", { className: "text-base text-slate-400", children: "Select a live camera to view FMI point forecast for that area." }))] }), _jsxs("div", { className: "border border-slate-800 rounded-2xl p-5 bg-slate-950/60", children: [_jsxs("div", { className: "flex items-center justify-between mb-3 gap-4", children: [_jsxs("div", { className: "flex flex-col", children: [_jsxs("h3", { className: "text-lg font-semibold text-slate-100 flex items-center gap-1", children: ["Alerts", ' ', selectedRegion && (_jsxs("span", { className: "text-sm text-slate-400 ml-1", children: ["(", selectedRegion, ")"] })), _jsx(InfoTooltip, { text: "Official FMI CAP warnings are fetched and then filtered to your region and chosen road condition. If no warnings match the condition, a default information message is shown instead." })] }), nearestWeatherStation && (_jsxs("span", { className: "text-sm text-slate-500", children: ["Based on nearest Digitraffic station:\u00A0", _jsx("span", { className: "text-slate-200", children: nearestWeatherStation.name })] })), _jsxs("span", { className: "text-xs text-slate-500 mt-1", children: ["Filtering by:\u00A0", _jsx("span", { className: "font-semibold text-slate-100", children: conditions }), ' ', "conditions"] }), _jsxs("span", { className: "text-xs text-slate-500", children: ["Notification mode:\u00A0", _jsx("span", { className: "font-semibold text-slate-100", children: notificationModeLabel })] })] }), _jsxs("div", { className: "flex flex-col items-end", children: [_jsx("label", { className: "text-xs text-slate-500 mb-1", children: "Filter by warning type" }), _jsxs("select", { value: selectedAlertType, onChange: (e) => setSelectedAlertType(e.target.value), className: "px-3 py-1.5 text-sm rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500", children: [_jsx("option", { value: "all", children: "All types" }), alertTypeOptions.map(([value, label]) => ((typeof value === "string" && typeof label === "string") && _jsx("option", { value: value, children: label }, value)))] })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2 max-h-80 overflow-y-auto pr-1", children: [!selectedCamera && alerts.length === 0 && (_jsx("div", { className: "text-sm text-slate-400 mb-1", children: "Select a live camera to view official FMI warnings for that area." })), selectedCamera &&
                                                                alerts.length > 0 &&
                                                                alertsFilteredByTypeAndCondition.length === 0 && (_jsxs("div", { className: "text-xs text-slate-400 mb-1", children: ["No warnings matching", ' ', _jsx("span", { className: "font-semibold text-slate-100", children: conditions }), ' ', "\u2013 showing all warnings of the selected type instead."] })), displayAlerts.map((alert, index) => (_jsxs("div", { className: "flex flex-col gap-1 border border-slate-800 rounded-xl p-3 bg-slate-900/80", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: `w-2.5 h-2.5 rounded-full ${alert.color === 'red'
                                                                                    ? 'bg-rose-500'
                                                                                    : alert.color === 'green'
                                                                                        ? 'bg-emerald-400'
                                                                                        : 'bg-amber-400'}` }), _jsx("span", { className: "text-xs uppercase tracking-wide text-slate-200", children: alert.eventName || 'Weather warning' }), _jsx("span", { className: "ml-auto text-xs text-slate-500", children: alert.severity })] }), _jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { className: "text-sm flex-1 text-slate-300", children: alert.text }), _jsx("button", { className: "w-7 h-7 border border-slate-600 rounded-full flex items-center justify-center hover:bg-slate-800 transition", children: _jsx(Info, { className: "w-3.5 h-3.5 text-slate-300" }) })] })] }, index)))] }), _jsx("div", { className: "flex items-center justify-center border border-slate-800 rounded-2xl p-3 bg-slate-900/80", children: selectedCameraLocation ? (_jsxs(MapContainer, { center: [
                                                                selectedCameraLocation.lat,
                                                                selectedCameraLocation.lon,
                                                            ], zoom: 8, scrollWheelZoom: false, className: "w-full h-80 rounded-xl overflow-hidden", children: [_jsx(TileLayer, { url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: "\u00A9 OpenStreetMap contributors" }), _jsx(Circle, { center: [
                                                                        selectedCameraLocation.lat,
                                                                        selectedCameraLocation.lon,
                                                                    ], radius: 20000, pathOptions: { color: 'skyblue', fillOpacity: 0.2 } })] })) : (_jsx("p", { className: "text-sm text-slate-400 text-center px-4", children: "Select a live camera to view the location on the map." })) })] })] })] })] }))] })] }));
};
export default TrafficWeatherDashboard;

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect } from 'react';
import SunnyIcon from '@mui/icons-material/Sunny';
import AirIcon from '@mui/icons-material/Air';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import useAxios from '../hooks/useAxios';
import CircularProgress from '@mui/material/CircularProgress';
import { useSettings } from './SettingsContext';
import { useHomeState } from '../redux/storeHooks';
import Slider from "@mui/material/Slider";
const marks = [...Array(25).keys()].map((i) => ({
    value: i,
    label: i % 2 === 0 ? i.toString() : ""
}));
const regions = {
    Helsinki: [60.1695, 24.9355],
    Tampere: [61.4991, 23.7871],
    Oulu: [65.0124, 25.4682],
    Rovaniemi: [66.5022, 25.7325],
    Turku: [60.4515, 22.2687],
};
const getClosestRegion = (lat, lon) => {
    let closest = null;
    let minDist = Infinity;
    for (const [name, [rLat, rLon]] of Object.entries(regions)) {
        const dist = Math.pow(lat - rLat, 2) + Math.pow(lon - rLon, 2);
        if (dist < minDist) {
            minDist = dist;
            closest = name;
        }
    }
    if (closest == null) {
        return "Helsinki";
    }
    else {
        return closest;
    }
};
const themeClass = {
    dark: {
        background: 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900',
        h1: 'text-gray-100',
        h2: 'text-gray-100',
        text: 'text-gray-400',
        container: 'border border-slate-700 rounded-2xl bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800',
        container2: 'border border-slate-700 bg-gray-900',
        icon: "#9CA3AF"
    },
    light: {
        background: 'bg-gradient-to-br from-gray-300 via-gray-200 to-gray-300',
        h1: 'text-gray-900',
        h2: 'text-gray-800',
        text: 'text-gray-700',
        container: 'border border-slate-300 rounded-2xl bg-gray-200 backdrop-blur-sm',
        container2: 'border border-slate-300 bg-gray-200',
        icon: "#374151"
    }
};
const toUTCDate = (time) => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), time, 0o0));
};
const getClosestTimeValue = (type, hour, values) => {
    const filtered = values.filter(v => v.dataType === type);
    if (filtered.length === 0)
        return null;
    let closest = null;
    let minDiff = Infinity;
    for (const item of filtered) {
        const itemHour = new Date(item.timestamp).getHours();
        const diff = Math.abs(itemHour - hour);
        if (diff < minDiff) {
            minDiff = diff;
            closest = item;
        }
    }
    if (closest) {
        return closest.value;
    }
    else {
        return 0;
    }
};
const HomeView = () => {
    const { theme, temperatureUnit, locationEnabled } = useSettings();
    const [hour, setHour] = useHomeState('hour');
    const [location, setLocation] = useHomeState('location');
    const [mapData, setMapData] = useHomeState('mapData');
    const [mapError, setMapError] = useHomeState('mapError');
    const [weatherData, setWeatherData] = useHomeState('weatherData');
    const [weatherError, setWeatherError] = useHomeState('weatherError');
    const [summaryData, setSummaryData] = useHomeState('summaryData');
    const [summaryError, setSummaryError] = useHomeState('summaryError');
    const [timeData, setTimeData] = useHomeState('timeData');
    const [timeError, setTimeError] = useHomeState('timeError');
    const { data: wData, loading: weatherLoading, error: wError } = useAxios({
        url: "dashboard/weather"
    });
    const { data: sData, loading: summaryLoading, error: sError } = useAxios({
        url: "dashboard/summary"
    });
    const { data: mData, loading: mapLoading, error: mError } = useAxios({
        url: "dashboard/map",
    });
    const { data: tData, loading: timeLoading, error: tError } = useAxios({
        url: `dashboard/timeline?region=${getClosestRegion(location[0], location[1]) + "%20Region"}&from=${toUTCDate(0).toISOString()}&to=${toUTCDate(24).toISOString()}`
    });
    useEffect(() => {
        if (mData)
            setMapData(mData);
    }, [mData]);
    useEffect(() => {
        if (mError)
            setMapError(mError);
    }, [mError]);
    useEffect(() => {
        if (wData)
            setWeatherData(wData);
    }, [wData]);
    useEffect(() => {
        if (wError)
            setWeatherError(wError);
    }, [wError]);
    useEffect(() => {
        if (sData)
            setSummaryData(sData);
    }, [sData]);
    useEffect(() => {
        if (sError)
            setSummaryError(sError);
    }, [sError]);
    useEffect(() => {
        if (tData)
            setTimeData(tData);
    }, [tData]);
    useEffect(() => {
        if (tError)
            setTimeError(tError);
    }, [tError]);
    const errorText = (error) => {
        return _jsx("div", { className: themeClass[theme].text, children: error });
    };
    const formatTemp = (tempC) => {
        if (tempC === undefined || tempC === null || isNaN(tempC))
            return '-';
        if (temperatureUnit === 'celsius')
            return `${Math.round(tempC)}°C`;
        return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    };
    const getPointData = (data, regions) => {
        const closest = getClosestRegion(data.latitude, data.longitude);
        const regionData = regions != null ? regions.find(d => d.region.toLocaleLowerCase().includes(closest.toLocaleLowerCase())) : null;
        if (regionData) {
            return _jsxs(_Fragment, { children: [_jsx("div", { className: "font-medium", children: data.name }), _jsxs("div", { children: ["RoadCondition: ", data.roadCondition] }), _jsxs("div", { children: ["Temperature: ", formatTemp(regionData.temperature)] }), _jsxs("div", { children: ["WindSpeed: ", regionData.windSpeed + " m/s"] }), _jsxs("div", { children: ["Precipitation: ", regionData.precipitation + " mm"] })] });
        }
        else {
            return _jsxs(_Fragment, { children: [_jsx("div", { className: "font-medium", children: data.name }), _jsxs("div", { children: ["RoadCondition: ", data.roadCondition] })] });
        }
    };
    return (_jsx("div", { className: `flex w-[100%] h-[100%] justify-center items-center min-h-screen w-full px-4 sm:px-6 lg:px-10 py-4 transition-colors duration-500 text-[15px] sm:text-base ${themeClass[theme].background}`, children: _jsxs("div", { className: `rounded-2xl shadow-lg p-[40px] hover:shadow-xl transition-all duration-300 flex flex-col justify-between item-center w-[70%] h-[90%] ${themeClass[theme].container}`, children: [_jsxs("div", { className: 'flex justify-between', children: [_jsx("h2", { className: `text-2xl font-bold mb-8 ${themeClass[theme].h1}`, children: "Home Dashboard Overview" }), _jsx("div", { children: _jsx("p", { className: `text-m ${themeClass[theme].text}`, children: "Activate location from settings to get data closest to your location." }) })] }), _jsxs("div", { className: "flex w-full justify-between w-full h-[80%]", children: [_jsxs("div", { className: "flex flex-col w-[75%] h-full justify-between", children: [_jsxs("div", { className: "flex w-full justify-between h-[28%]", children: [_jsxs("div", { className: `rounded-2xl shadow-lg p-5 sm:p-6 hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-around w-[32%] ${themeClass[theme].container2} ${themeClass[theme].text}`, children: [weatherLoading && _jsx(CircularProgress, {}), weatherError && errorText(weatherError), !weatherLoading && !weatherError && weatherData && _jsxs(_Fragment, { children: [_jsx("span", { className: "text-[20px] font-medium", children: "Temperature" }), _jsx(SunnyIcon, { sx: { fontSize: 35, color: themeClass[theme].icon } }), _jsx("span", { className: "text-sm", children: formatTemp(getClosestTimeValue("temperature", hour, timeData)) })] })] }), _jsxs("div", { className: `rounded-2xl shadow-lg p-5 sm:p-6 hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-around w-[32%] ${themeClass[theme].container2} ${themeClass[theme].text}`, children: [weatherLoading && _jsx(CircularProgress, {}), weatherError && errorText(weatherError), !weatherLoading && !weatherError && weatherData && _jsxs(_Fragment, { children: [_jsx("span", { className: "text-[20px] font-medium", children: "Wind" }), _jsx(AirIcon, { sx: { fontSize: 35, color: themeClass[theme].icon } }), _jsx("span", { className: "text-sm", children: getClosestTimeValue("wind_speed", hour, timeData) + " m/s" })] })] }), _jsxs("div", { className: `rounded-2xl shadow-lg p-5 sm:p-6 hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-around w-[32%] ${themeClass[theme].container2} ${themeClass[theme].text}`, children: [weatherLoading && _jsx(CircularProgress, {}), weatherError && errorText(weatherError), !weatherLoading && !weatherError && weatherData && _jsxs(_Fragment, { children: [_jsx("span", { className: "text-[20px] font-medium", children: "Precipitation" }), _jsx(WaterDropIcon, { sx: { fontSize: 35, color: themeClass[theme].icon } }), _jsx("span", { className: "text-sm", children: getClosestTimeValue("precipitation", hour, timeData) + " mm" })] })] })] }), _jsxs("div", { className: `rounded-2xl shadow-lg p-5 sm:p-6 hover:shadow-xl transition-all duration-300 flex items-center justify-center rounded-lg p-3 w-full h-[70%] ${themeClass[theme].container2}`, children: [mapLoading && _jsx(CircularProgress, {}), mapError && errorText(mapError), !mapLoading && !mapError && _jsxs(MapContainer, { center: location, zoom: 10, className: "h-full w-full", children: [_jsx(TileLayer, { url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" }), mapData && mapData.map((p) => (_jsx(Marker, { position: [p.latitude, p.longitude], children: _jsx(Popup, { children: getPointData(p, weatherData) }) }, p.id)))] })] })] }), _jsxs("div", { className: `rounded-2xl shadow-lg p-5 gap-5 sm:p-6 hover:shadow-xl transition-all duration-300 p-[20px] flex flex-col items-center w-[24%] ${themeClass[theme].container2}`, children: [_jsx("h3", { className: `text-[20px] font-medium mb-1 ${themeClass[theme].h2}`, children: "Alerts" }), _jsxs("div", { className: "flex flex-col gap-1 items-center justify-around text-sm ml-2 h-full", children: [summaryLoading && _jsx(CircularProgress, {}), summaryError && errorText(summaryError), !summaryLoading && !summaryError && summaryData && _jsxs(_Fragment, { children: [_jsxs("div", { className: 'flex flex-col w-[100%] h-[40%] gap-5', children: [_jsx("h3", { className: `flex items-center text-[15px] ${themeClass[theme].h2}`, children: "Accidents" }), _jsx("ul", { className: `flex flex-col gap-2 ${themeClass[theme].text}`, children: summaryData.alerts.map(d => {
                                                                return _jsx("li", { children: d });
                                                            }) })] }), _jsxs("div", { className: 'flex flex-col w-[100%] h-[40%] gap-5', children: [_jsx("h3", { className: `flex items-center text-[15px] ${themeClass[theme].h2}`, children: "Road Closures" }), _jsxs("ul", { className: `flex flex-col gap-2 ${themeClass[theme].text}`, children: [_jsx("li", { children: `Temperature: ${formatTemp(summaryData.temperature)}` }), _jsx("li", { children: `Road friction: ${summaryData.temperature}` }), _jsx("li", { children: `Congestion level: ${summaryData.temperature}` })] })] })] })] })] })] }), _jsx("div", { children: _jsx(Slider, { className: themeClass[theme].text, value: hour, onChange: (e, v) => setHour(v), min: 0, max: 24, step: 1, marks: marks, sx: {
                            color: themeClass[theme].icon,
                            '& .MuiSlider-markLabel': {
                                color: themeClass[theme].icon,
                            }
                        } }) })] }) }));
};
export default HomeView;

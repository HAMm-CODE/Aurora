import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useEffect } from 'react';
import Slider from "@mui/material/Slider";
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TrafficIcon from '@mui/icons-material/Traffic';
import CloudIcon from '@mui/icons-material/Cloud';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import useAxios from '../hooks/useAxios';
import CircularProgress from '@mui/material/CircularProgress';
import { useSettings } from './SettingsContext';
import { useLocationState } from '../redux/storeHooks';
const marks = [...Array(25).keys()].map((i) => ({
    value: i,
    label: i % 2 === 0 ? i.toString() : ""
}));
const buildUrl = (city, road) => {
    let url = "insights/search?";
    if (city.length > 0) {
        url += `city=${city}&`;
    }
    if (road.length > 0) {
        url += `roadName=${road}`;
    }
    return url;
};
const themeClass = {
    dark: {
        background: 'bg-gray-900',
        h1: 'text-gray-100',
        h2: 'text-gray-200',
        h3: 'text-gray-300',
        text: 'text-gray-400',
        container: 'bg-gray-800',
        lines: 'text-gray-400 border-slate-500',
        icon: "#9CA3AF",
        condition: 'bg-gray-200 text-gray-600'
    },
    light: {
        background: 'bg-gradient-to-br from-gray-300 via-gray-200 to-gray-300',
        h1: 'text-gray-900',
        h2: 'text-gray-800',
        h3: 'text-gray-700',
        text: 'text-gray-600',
        container: 'border border-slate-300 rounded-2xl bg-gray-200 backdrop-blur-sm',
        lines: 'text-gray-600 border-slate-1000',
        icon: "#374151",
        condition: 'bg-gray-800 text-gray-400'
    }
};
const WINDOW = 5;
const toUTCDate = (time) => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), time, 0o0));
};
const LocationView = () => {
    const { theme, temperatureUnit } = useSettings();
    const [timeWindow, setTimeWindow] = useLocationState('timeWindow');
    const [openSummary, setOpenSummary] = useLocationState('openSummary');
    const [openAlerts, setOpenAlerts] = useLocationState('openAlerts');
    const [city, setCity] = useLocationState('city');
    const [road, setRoad] = useLocationState('road');
    const [searchData, setSearchData] = useLocationState('searchData');
    const [searchError, setSearchError] = useLocationState('searchError');
    const [roadData, setRoadData] = useLocationState('roadData');
    const [roadError, setRoadError] = useLocationState('roadError');
    const [timeData, setTimeData] = useLocationState('timeData');
    const [timeError, setTimeError] = useLocationState('timeError');
    const { data: sData, loading: searchLoading, error: sError, refetch: fetchData } = useAxios({
        url: buildUrl(city, road),
        immediate: false
    });
    const { data: rData, loading: roadLoading, error: rError, refetch: fetchRoad } = useAxios({
        url: "insights/route-summary",
        method: "post",
        body: {
            points: [
                {
                    latitude: searchData?.latitude,
                    longitude: searchData?.longitude
                }
            ]
        },
        immediate: false,
        dependencies: [searchData]
    });
    const { data: tData, loading: timeLoading, error: tError, refetch: fetchTime } = useAxios({
        url: "insights/route-timeline",
        method: "post",
        body: {
            points: [
                {
                    latitude: searchData?.latitude,
                    longitude: searchData?.longitude
                }
            ],
            from: toUTCDate(0).toISOString(),
            to: toUTCDate(24).toISOString()
        },
        immediate: false,
        dependencies: [searchData]
    });
    useEffect(() => {
        if (sData) {
            setSearchData(sData);
        }
    }, [sData]);
    const prev = useRef(searchData);
    useEffect(() => {
        if (prev.current !== searchData) {
            fetchRoad();
            fetchTime();
        }
        prev.current = searchData;
    }, [searchData]);
    useEffect(() => {
        if (sError)
            setSearchError(sError);
    }, [sError]);
    useEffect(() => {
        if (rData) {
            console.log("data: " + rData);
            let copy = rData;
            copy.hazards = [...new Set(copy.hazards)];
            setRoadData(copy);
        }
    }, [rData]);
    useEffect(() => {
        if (rError)
            setRoadError(rError);
    }, [rError]);
    useEffect(() => {
        if (tData)
            setTimeData(tData);
    }, [tData]);
    useEffect(() => {
        if (tError)
            setTimeError(tError);
    }, [tError]);
    const moveWindow = (event, newValue) => {
        let [start, end] = newValue;
        let [oldStart, oldEnd] = timeWindow;
        if (oldStart != start) {
            let maxStart = start > 0 ? 19 : 0;
            let newStart = start < 0 || start > 19 ? maxStart : start;
            setTimeWindow([newStart, newStart + WINDOW]);
        }
        else if (oldEnd != end) {
            let maxEnd = end < 24 ? 5 : 24;
            let newEnd = end > 24 || end < 5 ? maxEnd : end;
            setTimeWindow([newEnd - WINDOW, newEnd]);
        }
    };
    const formatTemp = (tempC) => {
        if (tempC === undefined || tempC === null || isNaN(tempC))
            return '-';
        if (temperatureUnit === 'celsius')
            return `${Math.round(tempC)}°C`;
        return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    };
    const getSpan = () => {
        let [start, end] = timeWindow;
        let hourData = [];
        if (!timeData || timeData.length == 0) {
            return [];
        }
        let currentHour = start;
        for (let i = 0; i < 6; i++) {
            hourData.push({
                hour: `${currentHour.toString().padStart(2, "0")}:00`,
                condition: timeData[currentHour].condition,
                temp: formatTemp(timeData[currentHour].temp)
            });
            currentHour++;
        }
        return hourData;
    };
    const loading = searchLoading || roadLoading;
    const error = searchError || roadError;
    return (_jsx("div", { className: `flex w-[100%] h-[100%] justify-center items-center min-h-screen w-full px-4 sm:px-6 lg:px-10 py-4 transition-colors duration-500 text-[15px] sm:text-base ${themeClass[theme].background}`, children: _jsxs("div", { className: `rounded-2xl flex flex-col justify-between shadow-lg p-[40px] hover:shadow-xl transition-all duration-300 w-[70%] h-[90%] ${themeClass[theme].container}`, children: [_jsxs("div", { className: 'flex justify-between', children: [_jsx("h2", { className: `text-xl font-semibold ${themeClass[theme].h1}`, children: "Location-Based Insights" }), _jsx("div", { children: _jsx("p", { className: `text-m ${themeClass[theme].text}`, children: "Search city and/or road to view location related data." }) })] }), _jsxs("div", { children: [_jsx("h3", { className: `text-[15px] font-semibold ${themeClass[theme].h2}`, children: "City" }), _jsx("input", { type: "text", placeholder: "Search", className: `w-full border rounded-md px-3 py-2 text-sm ${themeClass[theme].lines}`, value: city, onChange: (e) => setCity(e.target.value) })] }), _jsxs("div", { children: [_jsx("h3", { className: `text-[15px] font-semibold ${themeClass[theme].h2}`, children: "Road" }), _jsx("input", { type: "text", placeholder: "Search", className: `w-full border rounded-md px-3 py-2 text-sm ${themeClass[theme].lines}`, value: road, onChange: (e) => setRoad(e.target.value) })] }), _jsx("div", { children: _jsx("button", { onClick: () => { fetchData(); }, className: `border rounded-md px-3 py-2 text-sm cursor-pointer ${themeClass[theme].lines}`, children: "Search" }) }), _jsxs("div", { className: `border-t pt-3 ${themeClass[theme].lines}`, children: [_jsxs("button", { className: `w-full flex justify-between items-center cursor-pointer ${themeClass[theme].lines}`, onClick: () => setOpenSummary(!openSummary), children: [_jsx("h3", { className: `text-lg font-medium ${themeClass[theme].h2}`, children: "Route Summary" }), openSummary ? _jsx(ExpandLessIcon, {}) : _jsx(ExpandMoreIcon, {})] }), loading && _jsx(CircularProgress, {}), error && error, !loading && !error && roadData && openSummary && (_jsxs("div", { className: "mt-3 space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: `flex items-center gap-2 ${themeClass[theme].h3}`, children: [_jsx(DirectionsCarIcon, {}), _jsx("span", { children: "Road Conditions" })] }), _jsx("div", { className: `px-3 py-1 rounded-md ${themeClass[theme].condition}`, children: roadData.conditions[0].condition })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: `flex items-center gap-2 ${themeClass[theme].h3}`, children: [_jsx(CloudIcon, {}), _jsx("span", { children: "Weather Forecast" })] }), _jsx("div", { className: `px-3 py-1 rounded-md ${themeClass[theme].condition}`, children: roadData.weatherForecasts[0].weatherCondition })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: `flex items-center gap-2 ${themeClass[theme].h3}`, children: [_jsx(TrafficIcon, {}), _jsx("span", { children: "Traffic Flow" })] }), _jsx("div", { className: `px-3 py-1 rounded-md ${themeClass[theme].condition}`, children: roadData.trafficFlows[0].congestionLevel })] })] }))] }), _jsxs("div", { className: `border-t pt-3 ${themeClass[theme].lines}`, children: [_jsxs("button", { className: `w-full flex justify-between items-center cursor-pointer ${themeClass[theme].lines}`, onClick: () => setOpenAlerts(!openAlerts), children: [_jsx("h3", { className: `text-lg font-medium ${themeClass[theme].h2}`, children: "Alerts" }), openAlerts ? _jsx(ExpandLessIcon, {}) : _jsx(ExpandMoreIcon, {})] }), loading && _jsx(CircularProgress, {}), error && error, !loading && !error && roadData && openAlerts && (_jsx("div", { className: "mt-3 space-y-2 text-sm", children: roadData.hazards.map(d => {
                                return _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { children: "\u26A0\uFE0F" }), " ", _jsx("span", { children: d })] });
                            }) }))] }), _jsxs("div", { className: `border-t pt-3 ${themeClass[theme].lines}`, children: [_jsx("h3", { className: `text-lg font-medium ${themeClass[theme].h2}`, children: "Route Timeline" }), _jsxs("div", { className: `border rounded-md mt-3 p-2 overflow-x-auto ${themeClass[theme].lines}`, children: [timeLoading && _jsx(CircularProgress, {}), timeError && timeError, !timeLoading && !timeError &&
                                    _jsx("div", { className: `grid grid-cols-6 text-center gap-2 ${themeClass[theme].text}`, children: getSpan().map((d, i) => (_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("span", { className: "text-sm font-medium", children: d.hour }), _jsx("span", { className: `px-3 py-0 rounded-md ${themeClass[theme].condition}`, children: d.condition }), _jsx("span", { className: "text-sm mt-1", children: d.temp })] }, i))) })] })] }), _jsx("div", { children: _jsx(Slider, { value: timeWindow, onChange: moveWindow, min: 0, max: 24, step: 1, track: false, marks: marks, sx: {
                            color: themeClass[theme].icon,
                            '& .MuiSlider-markLabel': {
                                color: themeClass[theme].icon,
                            },
                            "& .MuiSlider-thumb": {
                                width: 3,
                                height: 32,
                                borderRadius: 0,
                                backgroundColor: themeClass[theme].icon,
                            }
                        } }) })] }) }));
};
export default LocationView;

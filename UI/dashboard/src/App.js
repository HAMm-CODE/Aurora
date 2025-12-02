import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route } from "react-router-dom";
import ViewContainer from "./containers/ViewContainer";
import HomeView from "./views/HomeView";
import AnalyticsAndTrends from './views/AnalyticsandTrends';
import TrafficWeatherDashboard from './views/TrafficWeatherDashboard';
import { SettingsProvider } from "./views/SettingsContext";
import LocationView from "./views/LocationView";
function App() {
    return (_jsx(SettingsProvider, { children: _jsx(Routes, { children: _jsxs(Route, { path: "/", element: _jsx(ViewContainer, {}), children: [_jsx(Route, { index: true, element: _jsx(HomeView, {}) }), _jsx(Route, { path: "/location", element: _jsx(LocationView, {}) }), _jsx(Route, { path: "/analytics", element: _jsx(AnalyticsAndTrends, {}) }), _jsx(Route, { path: "/liveTraffic", element: _jsx(TrafficWeatherDashboard, {}) })] }) }) }));
}
export default App;

import { jsx as _jsx } from "react/jsx-runtime";
// SettingsContext.tsx
import { createContext, useContext, useState } from 'react';
const SettingsContext = createContext(undefined);
export const SettingsProvider = ({ children }) => {
    const [theme, setTheme] = useState('dark');
    const [temperatureUnit, setTemperatureUnit] = useState('celsius');
    const [notificationType, setNotificationType] = useState('push');
    const [locationEnabled, setLocationEnabled] = useState(true);
    return (_jsx(SettingsContext.Provider, { value: {
            theme,
            setTheme,
            temperatureUnit,
            setTemperatureUnit,
            notificationType,
            setNotificationType,
            locationEnabled,
            setLocationEnabled,
        }, children: children }));
};
export const useSettings = () => {
    const ctx = useContext(SettingsContext);
    if (!ctx) {
        throw new Error('useSettings must be used inside SettingsProvider');
    }
    return ctx;
};

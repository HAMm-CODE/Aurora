import { jsx as _jsx } from "react/jsx-runtime";
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
vi.mock('./SettingsContext', () => ({
    useSettings: () => ({
        theme: 'dark',
        temperatureUnit: 'celsius',
        locationEnabled: true,
    }),
}));
vi.mock('recharts', () => {
    const Mock = ({ children }) => _jsx("div", { children: children });
    return {
        LineChart: Mock,
        Line: Mock,
        XAxis: Mock,
        YAxis: Mock,
        CartesianGrid: Mock,
        ResponsiveContainer: Mock,
        Tooltip: Mock,
    };
});
beforeEach(() => {
    global.fetch = vi.fn((url) => {
        // Digitraffic stations
        if (url.includes('tie.digitraffic.fi/api/weather/v1/stations')) {
            return Promise.resolve({
                ok: true,
                json: async () => ({
                    features: [
                        {
                            id: '1',
                            geometry: { coordinates: [23.7, 61.5] },
                            properties: { name: 'Station A' },
                        },
                        {
                            id: '2',
                            geometry: { coordinates: [24.0, 61.6] },
                            properties: { name: 'Station B' },
                        },
                    ],
                }),
            });
        }
        // Open-Meteo forecast
        if (url.includes('api.open-meteo.com')) {
            return Promise.resolve({
                ok: true,
                json: async () => {
                    const times = [
                        '2025-01-01T00:00:00Z',
                        '2025-01-01T01:00:00Z',
                        '2025-01-01T02:00:00Z',
                    ];
                    return {
                        hourly: {
                            time: times,
                            temperature_2m: [0, -1, -2],
                            precipitation: [0, 0.5, 2],
                        },
                    };
                },
            });
        }
        return Promise.resolve({
            ok: true,
            json: async () => ({}),
        });
    });
});
afterEach(() => {
    vi.restoreAllMocks();
});
import AnalyticsandTrends from './AnalyticsandTrends';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
describe('AnalyticsandTrends', () => {
    it('renders analytics and route selection sections without crashing', () => {
        render(_jsx(AnalyticsandTrends, {}));
        expect(screen.getByText(/Analytics & Route Prediction/i)).toBeInTheDocument();
        expect(screen.getByText(/Route selection/i)).toBeInTheDocument();
        expect(screen.getByText(/Compare two Finnish road weather stations/i)).toBeInTheDocument();
    });
});

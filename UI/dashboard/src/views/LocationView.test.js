import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { test, describe, expect, vi } from 'vitest';
import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../redux/uireducer";
export function createTestStore(preloadedState) {
    return configureStore({
        reducer: {
            ui: uiReducer,
        },
        preloadedState,
        middleware: (getDefault) => getDefault({
            serializableCheck: false,
        }),
    });
}
vi.mock("../hooks/useAxios", () => ({
    default: vi.fn(() => ({
        data: null,
        loading: false,
        error: null,
        refetch: vi.fn(),
    }))
}));
vi.mock('./SettingsContext', () => ({
    useSettings: () => ({
        theme: 'dark',
        temperatureUnit: 'celsius',
        locationEnabled: true,
    }),
}));
const store = createTestStore({
    ui: {
        homeView: {
            hour: 12,
            location: { lat: 60.192059, lng: 24.945831 },
            mapData: null,
            mapError: null,
            weatherData: null,
            weatherError: null,
            summaryData: null,
            summaryError: null,
            timeData: null,
            timeError: null
        },
        locationView: {
            timeWindow: [0, 5],
            openSummary: true,
            openAlerts: true,
            city: "",
            road: "",
            searchData: null,
            searchError: null,
            roadError: null,
            timeError: null,
            timeData: null,
            roadData: {
                routeName: "Test Route",
                conditions: [{
                        condition: "Icy",
                        roadSurfaceTemperature: -3,
                        frictionEstimate: 0.4,
                    }],
                weatherForecasts: [{
                        weatherCondition: "Snow",
                        forecastTime: new Date(),
                        temperature: -5,
                        precipitationAmount: 2,
                        windSpeed: 4,
                    }],
                trafficFlows: [{
                        congestionLevel: "Heavy",
                        timestamp: new Date(),
                        averageSpeed: 45,
                        vehicleCount: 120,
                    }],
                hazards: [],
            },
        },
        analyticsView: {
            routeLocations: [],
            fromLocationId: '',
            toLocationId: '',
            locationsError: null,
            frictionData: [],
            trafficData: [],
            chartsError: null,
            departureChoice: 'now'
        },
        trafficView: {
            searchLocation: '',
            selectedCamera: '',
            roadType: 'Highways',
            conditions: 'Icy',
            weatherData: [],
            alerts: [],
            error: '',
            currentTempC: null,
            cameraStations: [],
            cameraPresets: [],
            currentCameraImage: '',
            lastImageUpdate: null,
            selectedCameraLocation: null,
            nearestWeatherStation: null,
            selectedRegion: null,
            fmiPointData: null,
            selectedAlertType: 'all',
            toast: null,
            lastDetectedCondition: null,
            cameraSort: 'name',
        }
    }
});
import LocationView from './LocationView';
import useAxios from '../hooks/useAxios';
import { Provider } from "react-redux";
describe("LocationView tests", () => {
    test("renders city and road input fields", () => {
        render(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        const inputs = screen.getAllByPlaceholderText("Search");
        expect(inputs).toHaveLength(2);
        const cityInput = inputs[0];
        const roadInput = inputs[1];
        expect(cityInput).toBeInTheDocument();
        expect(roadInput).toBeInTheDocument();
        fireEvent.change(cityInput, { target: { value: "Tampere" } });
        fireEvent.change(roadInput, { target: { value: "E75" } });
        expect(cityInput).toHaveValue("Tampere");
        expect(roadInput).toHaveValue("E75");
        expect(screen.getByText("Search")).toBeInTheDocument();
    });
    test("shows loading spinner during search", () => {
        vi.mocked(useAxios)
            .mockReturnValueOnce({ data: null, loading: true, error: null, refetch: vi.fn() }) // search
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // route-summary
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }); // timeline
        render(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        const spinners = screen.getAllByRole("progressbar");
        expect(spinners.length).toBeGreaterThan(0);
    });
    test("shows route summary when roadData is present", () => {
        render(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        expect(screen.getByText("Road Conditions")).toBeInTheDocument();
        expect(screen.getByText("Icy")).toBeInTheDocument();
        expect(screen.getByText("Weather Forecast")).toBeInTheDocument();
        expect(screen.getByText("Snow")).toBeInTheDocument();
        expect(screen.getByText("Traffic Flow")).toBeInTheDocument();
        expect(screen.getByText("Heavy")).toBeInTheDocument();
    });
    test("updates timeline when tData fetch completes", async () => {
        vi.mocked(useAxios)
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // search
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // route-summary
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }); // timeline
        const { rerender } = render(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        vi.mocked(useAxios)
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // search
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // route-summary
            .mockReturnValueOnce({ data: null, loading: false, error: null, refetch: vi.fn() }) // timeline
            .mockReturnValueOnce({
            data: [
                { condition: "Clear", temp: 3 },
                { condition: "Snow", temp: -2 },
                { condition: "Rain", temp: 4 },
                { condition: "Cloudy", temp: 5 },
                { condition: "Windy", temp: 2 },
                { condition: "Fog", temp: 1 },
                { condition: "Clear", temp: 3 },
                { condition: "Snow", temp: -2 },
                { condition: "Rain", temp: 4 },
                { condition: "Cloudy", temp: 5 },
                { condition: "Windy", temp: 2 },
                { condition: "Fog", temp: 1 },
                { condition: "Clear", temp: 3 },
                { condition: "Snow", temp: -2 },
                { condition: "Rain", temp: 4 },
                { condition: "Cloudy", temp: 5 },
                { condition: "Windy", temp: 2 },
                { condition: "Fog", temp: 1 },
                { condition: "Clear", temp: 3 },
                { condition: "Snow", temp: -2 },
                { condition: "Rain", temp: 4 },
                { condition: "Cloudy", temp: 5 },
                { condition: "Windy", temp: 2 },
                { condition: "Fog", temp: 1 },
            ],
            loading: false,
            error: null,
            refetch: vi.fn(),
        });
        rerender(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        const timelineGrid = await screen.findByTestId("timeline-grid");
        expect(within(timelineGrid).getByText("00:00")).toBeInTheDocument();
        expect(within(timelineGrid).getByText("05:00")).toBeInTheDocument();
        expect(within(timelineGrid).getByText("Clear")).toBeInTheDocument();
        expect(within(timelineGrid).getByText("Snow")).toBeInTheDocument();
        expect(within(timelineGrid).getByText("Rain")).toBeInTheDocument();
    });
    test("slider moves and updates timeWindow state", () => {
        render(_jsx(Provider, { store: store, children: _jsx(LocationView, {}) }));
        const thumbs = screen.getAllByRole("slider");
        const startThumb = thumbs[0];
        const endThumb = thumbs[1];
        expect(startThumb).toHaveAttribute("aria-valuenow", "0");
        expect(endThumb).toHaveAttribute("aria-valuenow", "5");
        fireEvent.keyDown(startThumb, { key: "ArrowRight" });
        fireEvent.keyDown(endThumb, { key: "ArrowRight" });
        fireEvent.keyDown(endThumb, { key: "ArrowRight" });
        expect(startThumb).toHaveAttribute("aria-valuenow", "3");
        expect(endThumb).toHaveAttribute("aria-valuenow", "8");
    });
});

import { jsx as _jsx } from "react/jsx-runtime";
import { test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import HomeView from "./HomeView";
import useAxios from "../hooks/useAxios";
vi.mock("../hooks/useAxios", () => ({
    default: vi.fn(() => ({
        data: null,
        loading: false,
        error: null,
        refetch: vi.fn(),
    }))
}));
vi.mock("../components/SettingsContext", () => ({
    useSettings: () => ({
        theme: "light",
        temperatureUnit: "celsius",
        locationEnabled: true,
    })
}));
vi.mock("../redux/storeHooks", () => {
    const setFn = vi.fn();
    return {
        useHomeState: (key) => {
            const defaults = {
                hour: [12, setFn],
                location: [[60, 25], setFn],
                mapData: [[], setFn],
                mapError: [null, setFn],
                weatherData: [
                    [
                        { region: "Helsinki", temperature: 5, windSpeed: 3, precipitation: 1 }
                    ],
                    setFn
                ],
                weatherError: [null, setFn],
                summaryData: [
                    { alerts: ["Accident on E12"], temperature: 3 },
                    setFn
                ],
                summaryError: [null, setFn],
                timeData: [
                    [
                        { dataType: "temperature", timestamp: new Date().toISOString(), value: 6 },
                        { dataType: "wind_speed", timestamp: new Date().toISOString(), value: 4 },
                        { dataType: "precipitation", timestamp: new Date().toISOString(), value: 1 }
                    ],
                    setFn
                ],
                timeError: [null, setFn],
            };
            return defaults[key];
        }
    };
});
test("renders current temperature, wind and precipitation", () => {
    render(_jsx(HomeView, {}));
    expect(screen.getByText("Temperature")).toBeInTheDocument();
    expect(screen.getByText("6°C")).toBeInTheDocument();
    expect(screen.getByText("Wind")).toBeInTheDocument();
    expect(screen.getByText("4 m/s")).toBeInTheDocument();
    expect(screen.getByText("Precipitation")).toBeInTheDocument();
    expect(screen.getByText("1 mm")).toBeInTheDocument();
});
test("shows road alerts list", () => {
    render(_jsx(HomeView, {}));
    expect(screen.getByText("Accidents")).toBeInTheDocument();
    expect(screen.getByText("Accident on E12")).toBeInTheDocument();
});
test("slider updates hour state when moved", () => {
    const { container } = render(_jsx(HomeView, {}));
    const slider = container.querySelector('[role="slider"]');
    expect(slider).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: 15 } });
    expect(slider).toHaveAttribute("aria-valuenow", "15");
});
test("shows loading spinner when weather is loading", () => {
    vi.mocked(useAxios).mockReturnValueOnce({
        data: null,
        loading: true,
        error: null,
        refetch: vi.fn(),
    });
    render(_jsx(HomeView, {}));
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
});

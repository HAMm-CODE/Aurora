import { createSlice } from "@reduxjs/toolkit";
const initialState = {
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
        timeWindow: [0, 6],
        openSummary: true,
        openAlerts: true,
        city: '',
        road: '',
        searchData: null,
        searchError: null,
        roadData: null,
        roadError: null,
        timeData: null,
        timeError: null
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
};
const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        updateHomeField(state, action) {
            state.homeView[action.payload.key] = action.payload.value;
        },
        updateLocationField(state, action) {
            state.locationView[action.payload.key] = action.payload.value;
        },
        updateAnalyticsField(state, action) {
            state.analyticsView[action.payload.key] = action.payload.value;
        },
        updateTrafficField(state, action) {
            state.trafficView[action.payload.key] = action.payload.value;
        }
    },
});
export const { updateHomeField, updateLocationField, updateAnalyticsField, updateTrafficField } = uiSlice.actions;
export default uiSlice.reducer;

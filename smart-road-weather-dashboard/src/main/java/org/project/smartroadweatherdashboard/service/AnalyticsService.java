package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.infrastructure.OpenMeteoFeignClient;
import org.project.smartroadweatherdashboard.model.digitraffic.SensorHistoryResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.StationDataResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.WeatherStationsFeatureCollection;
import org.project.smartroadweatherdashboard.model.response.ForecastHour;
import org.project.smartroadweatherdashboard.model.response.KitkaSensorResponse;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final DigitrafficFeignClient digitrafficClient;
    private final OpenMeteoFeignClient openMeteoClient;

    /**
     * Fetches KITKA sensors for a station and returns their 6-hour history.
     * 
     * Steps:
     * 1. Fetch station metadata (optional - mainly for validation)
     * 2. Fetch station data to get sensor details with names and shortNames
     * 3. Identify KITKA sensors (shortName == "KITKA" or name contains "KITKA")
     * 4. Fetch last 6 hours of history for each KITKA sensor
     * 5. Return JSON structure with sensor data and history
     */
    public KitkaSensorResponse getKitkaSensorHistory(String stationId) {
        // Step 1: Fetch station data to get sensor details with names and shortNames
        StationDataResponse stationData = digitrafficClient.getStationDataWithSensors(stationId);

        if (stationData == null || stationData.getSensorValues() == null) {
            return new KitkaSensorResponse(stationId, new ArrayList<>());
        }

        // Step 2: Identify KITKA sensors from the sensorValues
        List<StationDataResponse.SensorValue> kitkaSensors = stationData.getSensorValues().stream()
                .filter(this::isKitkaSensor)
                .collect(Collectors.toList());

        // If no KITKA sensors found, return empty list
        if (kitkaSensors.isEmpty()) {
            return new KitkaSensorResponse(stationId, new ArrayList<>());
        }

        // Step 3: Calculate timestamp range (last 6 hours)
        Instant now = Instant.now();
        Instant sixHoursAgo = now.minus(6, ChronoUnit.HOURS);
        // Format as ISO8601: YYYY-MM-DDTHH:mm:ssZ
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'Z'").withZone(ZoneOffset.UTC);
        String fromTimestamp = formatter.format(sixHoursAgo);
        String toTimestamp = formatter.format(now);

        // Step 4: Fetch history for each KITKA sensor and build response
        List<KitkaSensorResponse.KitkaSensorData> kitkaSensorDataList = kitkaSensors.stream()
                .map(sensor -> {
                    try {
                        // Fetch history for this sensor (sensor ID is Integer, convert to String)
                        SensorHistoryResponse historyResponse = digitrafficClient.getSensorHistory(
                                stationId,
                                String.valueOf(sensor.getId()),
                                fromTimestamp,
                                toTimestamp);

                        // Convert history data points to response format
                        List<KitkaSensorResponse.KitkaSensorData.HistoryEntry> history = new ArrayList<>();
                        if (historyResponse != null && historyResponse.getValues() != null) {
                            history = historyResponse.getValues().stream()
                                    .map(point -> new KitkaSensorResponse.KitkaSensorData.HistoryEntry(
                                            point.getMeasuredTime(),
                                            point.getValue()))
                                    .sorted(Comparator
                                            .comparing(KitkaSensorResponse.KitkaSensorData.HistoryEntry::getTime))
                                    .collect(Collectors.toList());
                        }

                        return new KitkaSensorResponse.KitkaSensorData(
                                String.valueOf(sensor.getId()),
                                sensor.getName(),
                                sensor.getShortName(),
                                history);
                    } catch (Exception e) {
                        // Log error and return sensor with empty history
                        System.err.println("Error fetching history for sensor " + sensor.getId() + ": "
                                + e.getMessage());
                        return new KitkaSensorResponse.KitkaSensorData(
                                String.valueOf(sensor.getId()),
                                sensor.getName(),
                                sensor.getShortName(),
                                new ArrayList<>());
                    }
                })
                .collect(Collectors.toList());

        return new KitkaSensorResponse(stationId, kitkaSensorDataList);
    }

    /**
     * Helper method to check if a sensor is a KITKA sensor.
     * Returns true if shortName contains "KITKA" (case-insensitive) or name
     * contains "KITKA" (case-insensitive).
     */
    private boolean isKitkaSensor(StationDataResponse.SensorValue sensor) {
        String shortName = sensor.getShortName();
        String name = sensor.getName();
        return (shortName != null && shortName.toUpperCase().contains("KITKA"))
                || (name != null && name.toUpperCase().contains("KITKA"));
    }

    /**
     * Fetches all weather stations from Digitraffic API.
     * 
     * @return WeatherStationsFeatureCollection containing all weather stations
     */
    public WeatherStationsFeatureCollection getWeatherStations() {
        return digitrafficClient.getWeatherStations();
    }

    /**
     * Fetches weather forecast for a given latitude and longitude from Open-Meteo
     * API.
     * Extracts coordinates from Digitraffic weather stations and fetches forecast
     * data.
     * Returns up to 7 forecast hours starting from the current hour.
     * 
     * @param lat Latitude of the location
     * @param lon Longitude of the location
     * @return List of ForecastHour objects containing time, temperature, and
     *         precipitation
     */
    public List<ForecastHour> getForecastForCoordinates(Double lat, Double lon) {
        try {
            // Fetch forecast from Open-Meteo API
            OpenMeteoFeignClient.OpenMeteoResponse response = openMeteoClient.getForecast(
                    lat,
                    lon,
                    "temperature_2m,precipitation",
                    "auto",
                    1 // forecast_days = 1
            );

            if (response == null || response.getHourly() == null) {
                return new ArrayList<>();
            }

            List<String> times = response.getHourly().getTime();
            List<Double> temps = response.getHourly().getTemperature_2m();
            List<Double> precs = response.getHourly().getPrecipitation();

            if (times == null || temps == null || precs == null || times.isEmpty()) {
                return new ArrayList<>();
            }

            // Find the current hour index
            Instant now = Instant.now();
            String nowHourIsoPrefix = now.toString().substring(0, 13); // YYYY-MM-DDTHH
            int startIndex = -1;
            for (int i = 0; i < times.size(); i++) {
                if (times.get(i).startsWith(nowHourIsoPrefix)) {
                    startIndex = i;
                    break;
                }
            }
            if (startIndex == -1) {
                startIndex = 0; // If current hour not found, start from beginning
            }

            // Build result with up to 7 points
            List<ForecastHour> result = new ArrayList<>();
            int maxPoints = 7;
            for (int i = 0; i < maxPoints; i++) {
                int idx = startIndex + i;
                if (idx >= times.size()) {
                    break;
                }

                result.add(new ForecastHour(
                        times.get(idx),
                        temps.get(idx),
                        precs.get(idx)));
            }

            return result;
        } catch (Exception e) {
            System.err.println("Error fetching forecast for coordinates (" + lat + ", " + lon + "): " + e.getMessage());
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    /**
     * Fetches weather forecast for a specific weather station by its ID.
     * First fetches the station from Digitraffic to get coordinates, then fetches
     * forecast.
     * 
     * @param stationId The ID of the weather station
     * @return List of ForecastHour objects containing time, temperature, and
     *         precipitation
     */
    public List<ForecastHour> getForecastForStation(String stationId) {
        try {
            // Fetch weather stations to find the one with matching ID
            WeatherStationsFeatureCollection stations = digitrafficClient.getWeatherStations();

            if (stations == null || stations.getFeatures() == null) {
                return new ArrayList<>();
            }

            // Find the station with matching ID
            WeatherStationsFeatureCollection.WeatherStationFeature station = stations.getFeatures().stream()
                    .filter(f -> f.getProperties() != null &&
                            f.getProperties().getId() != null &&
                            String.valueOf(f.getProperties().getId()).equals(stationId))
                    .findFirst()
                    .orElse(null);

            if (station == null || station.getGeometry() == null ||
                    station.getGeometry().getCoordinates() == null ||
                    station.getGeometry().getCoordinates().size() < 2) {
                return new ArrayList<>();
            }

            // Extract coordinates: [longitude, latitude, elevation]
            List<Double> coords = station.getGeometry().getCoordinates();
            Double lon = coords.get(0);
            Double lat = coords.get(1);

            if (lat == null || lon == null) {
                return new ArrayList<>();
            }

            // Fetch forecast using coordinates
            return getForecastForCoordinates(lat, lon);
        } catch (Exception e) {
            System.err.println("Error fetching forecast for station " + stationId + ": " + e.getMessage());
            e.printStackTrace();
            return new ArrayList<>();
        }
    }
}
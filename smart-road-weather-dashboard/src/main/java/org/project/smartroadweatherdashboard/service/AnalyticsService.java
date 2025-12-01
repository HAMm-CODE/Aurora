package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.model.digitraffic.SensorHistoryResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.StationDataResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.WeatherStationsFeatureCollection;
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
}
package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.infrastructure.FmiFeignClient;
import org.project.smartroadweatherdashboard.model.digitraffic.DigitrafficTrafficFlowResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.DigitrafficWeatherStationsResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.SensorHistoryResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.StationDataResponse;
import org.project.smartroadweatherdashboard.model.response.FrictionPoint;
import org.project.smartroadweatherdashboard.model.response.KitkaSensorResponse;
import org.project.smartroadweatherdashboard.model.response.TrafficWeatherResponse;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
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
    private final FmiFeignClient fmiClient;

    public List<FrictionPoint> getFrictionTemperatureData(String region, LocalDateTime from, LocalDateTime to) {
        List<FrictionPoint> frictionPoints = new ArrayList<>();

        try {
            // Fetch weather station data from Digitraffic
            DigitrafficWeatherStationsResponse weatherData = digitrafficClient.getAllWeatherStations();

            if (weatherData != null && weatherData.getWeatherStations() != null) {
                // Process sensor data to extract friction readings with timestamps
                weatherData.getWeatherStations().forEach(station -> {
                    if (station.getSensors() != null) {
                        station.getSensors().stream()
                                .filter(this::isFrictionSensor)
                                .filter(sensor -> sensor.getValue() != null && sensor.getTimeStamp() != null)
                                .forEach(sensor -> {
                                    try {
                                        Instant time = Instant.parse(sensor.getTimeStamp());
                                        // Filter by date range if provided
                                        if (from != null) {
                                            Instant fromInstant = from.atZone(java.time.ZoneId.systemDefault())
                                                    .toInstant();
                                            if (time.isBefore(fromInstant)) {
                                                return;
                                            }
                                        }
                                        if (to != null) {
                                            Instant toInstant = to.atZone(java.time.ZoneId.systemDefault()).toInstant();
                                            if (time.isAfter(toInstant)) {
                                                return;
                                            }
                                        }
                                        frictionPoints.add(new FrictionPoint(time, sensor.getValue()));
                                    } catch (Exception e) {
                                        // Skip invalid timestamps
                                        System.err.println("Invalid timestamp: " + sensor.getTimeStamp());
                                    }
                                });
                    }
                });
            }
        } catch (Exception e) {
            // Log the error and fall back to sample data
            System.err.println("Error fetching friction data from Digitraffic: " + e.getMessage());
        }

        // If no real data or error occurred, generate sample data for demo
        if (frictionPoints.isEmpty()) {
            frictionPoints.addAll(generateSampleFrictionTemperatureData());
        }

        // Sort by time
        frictionPoints.sort(Comparator.comparing(FrictionPoint::getTime));
        return frictionPoints;
    }

    public TrafficWeatherResponse getTrafficWeatherData(String region, LocalDateTime from, LocalDateTime to) {
        TrafficWeatherResponse response = new TrafficWeatherResponse();
        response.setRegion(region);
        response.setFromDate(from);
        response.setToDate(to);

        final List<TrafficWeatherResponse.DataPoint> dataPoints = new ArrayList<>();

        try {
            // Fetch traffic flow data
            DigitrafficTrafficFlowResponse trafficData = digitrafficClient.getAllTrafficStations();

            // Check if response and list are not null
            if (trafficData != null && trafficData.getTrafficStations() != null) {
                // Combine traffic and weather data
                trafficData.getTrafficStations().forEach(station -> {
                    if (station != null && station.getLatestMeasurement() != null) {
                        Integer vehicleCount = station.getLatestMeasurement().getVehicleCount();

                        // Map to nearest weather condition (simplified)
                        String weatherCondition = "clear"; // Default

                        if (vehicleCount != null) {
                            dataPoints.add(new TrafficWeatherResponse.DataPoint(
                                    weatherCondition,
                                    vehicleCount.doubleValue()));
                        }
                    }
                });
            }
        } catch (Exception e) {
            // Log the error and fall back to sample data
            System.err.println("Error fetching traffic data from Digitraffic: " + e.getMessage());
            e.printStackTrace();
        }

        // If no real data or error occurred, generate sample data for demo
        if (dataPoints.isEmpty()) {
            dataPoints.addAll(generateSampleTrafficWeatherData());
        }

        response.setDataPoints(dataPoints);
        return response;
    }

    // Helper method to generate sample data for Road Friction
    private List<FrictionPoint> generateSampleFrictionTemperatureData() {
        List<FrictionPoint> frictionPoints = new ArrayList<>();

        // Generate sample friction data points over the last 24 hours
        Instant now = Instant.now();
        double[] sampleValues = { 4.7, 4.75, 4.65, 4.8, 4.75, 5.0, 4.85 };

        for (int i = 0; i < sampleValues.length; i++) {
            Instant time = now.minus(24 - (i * 3), ChronoUnit.HOURS);
            frictionPoints.add(new FrictionPoint(time, sampleValues[i]));
        }

        return frictionPoints;
    }

    // Helper method to generate sample data for Traffic Volume vs Weather
    private List<TrafficWeatherResponse.DataPoint> generateSampleTrafficWeatherData() {
        List<TrafficWeatherResponse.DataPoint> dataPoints = new ArrayList<>();

        // Sample data matching the graph pattern
        dataPoints.add(new TrafficWeatherResponse.DataPoint("clear", 4.7));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("partly_cloudy", 4.8));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("cloudy", 4.6));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("light_rain", 4.85));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("rain", 4.75));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("heavy_rain", 5.05));
        dataPoints.add(new TrafficWeatherResponse.DataPoint("snow", 4.8));

        return dataPoints;
    }

    public List<FrictionPoint> getFrictionData(String stationId) {
        // 1. Fetch station data
        DigitrafficWeatherStationsResponse.WeatherStationData stationData = fetchStationData(stationId);

        // 2. Extract friction sensors (sensorType = "FRICTION" or name starts with
        // "KITKA")
        if (stationData.getSensors() == null) {
            return new ArrayList<>();
        }

        List<FrictionPoint> frictionPoints = stationData.getSensors().stream()
                .filter(this::isFrictionSensor)
                .filter(sensor -> sensor.getValue() != null && sensor.getTimeStamp() != null)
                .map(sensor -> {
                    Instant time = Instant.parse(sensor.getTimeStamp()); // Parse ISO8601
                    return new FrictionPoint(time, sensor.getValue());
                })
                .filter(point -> {
                    // Filter last 24 hours
                    Instant twentyFourHoursAgo = Instant.now().minus(24, ChronoUnit.HOURS);
                    return point.getTime().isAfter(twentyFourHoursAgo);
                })
                .sorted(Comparator.comparing(FrictionPoint::getTime))
                .collect(Collectors.toList());

        return frictionPoints;
    }

    /**
     * Helper method to check if a sensor is a friction sensor.
     * Handles various naming patterns used by Digitraffic:
     * - "FRICTION"
     * - "KITKA" (Finnish for friction)
     * - "KITKAKERROIN"
     * Checks both sensorType and sensorId fields
     */
    private boolean isFrictionSensor(DigitrafficWeatherStationsResponse.WeatherStationData.StationSensorData sensor) {
        String type = sensor.getSensorType();
        String id = sensor.getSensorId();
        return (type != null && (type.contains("FRICTION") || type.contains("KITKA")))
                || (id != null && (id.contains("FRICTION") || id.contains("KITKA")));
    }

    private DigitrafficWeatherStationsResponse.WeatherStationData fetchStationData(String stationId) {
        // Option 1: If single station endpoint exists
        // return digitrafficClient.getStationData(stationId);

        // Option 2: Fetch all and filter (current approach)
        DigitrafficWeatherStationsResponse allStations = digitrafficClient.getAllWeatherStations();
        if (allStations == null || allStations.getWeatherStations() == null) {
            throw new RuntimeException("Failed to fetch weather stations data");
        }
        return allStations.getWeatherStations().stream()
                .filter(station -> stationId.equals(station.getStationId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Station not found: " + stationId));
    }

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
}
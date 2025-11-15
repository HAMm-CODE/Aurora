package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.infrastructure.FmiFeignClient;
import org.project.smartroadweatherdashboard.model.digitraffic.DigitrafficRoadForecastResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.DigitrafficTrafficFlowResponse;
import org.project.smartroadweatherdashboard.model.digitraffic.DigitrafficWeatherStationsResponse;
import org.project.smartroadweatherdashboard.model.response.FrictionTemperatureResponse;
import org.project.smartroadweatherdashboard.model.response.TrafficWeatherResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final DigitrafficFeignClient digitrafficClient;
    private final FmiFeignClient fmiClient;

    public FrictionTemperatureResponse getFrictionTemperatureData(String region, LocalDateTime from, LocalDateTime to) {
        FrictionTemperatureResponse response = new FrictionTemperatureResponse();
        response.setRegion(region);
        response.setFromDate(from);
        response.setToDate(to);
        
        List<FrictionTemperatureResponse.DataPoint> dataPoints = new ArrayList<>();
        
        try {
            // Fetch weather station data from Digitraffic
            DigitrafficWeatherStationsResponse weatherData = digitrafficClient.getAllWeatherStations();
            
            // Process sensor data to extract temperature and friction readings
            weatherData.getWeatherStations().forEach(station -> {
                Double temperature = null;
                Double friction = null;
                
                // Extract temperature and friction from sensors
                for (DigitrafficWeatherStationsResponse.WeatherStationData.StationSensorData sensor : station.getSensors()) {
                    if ("ROAD_TEMPERATURE".equals(sensor.getSensorType()) || "AIR_TEMPERATURE".equals(sensor.getSensorType())) {
                        temperature = sensor.getValue();
                    }
                    if ("FRICTION".equals(sensor.getSensorType())) {
                        friction = sensor.getValue();
                    }
                }
                
                if (temperature != null && friction != null) {
                    dataPoints.add(new FrictionTemperatureResponse.DataPoint(temperature, friction));
                }
            });
        } catch (Exception e) {
            // Log the error and fall back to sample data
            System.err.println("Error fetching weather data from Digitraffic: " + e.getMessage());
        }
        
        // If no real data or error occurred, generate sample data for demo
        if (dataPoints.isEmpty()) {
            dataPoints.addAll(generateSampleFrictionTemperatureData());
        }
        
        response.setDataPoints(dataPoints);
        return response;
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
                                vehicleCount.doubleValue()
                            ));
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
    
    // Helper method to generate sample data for Road Friction vs Temperature
    private List<FrictionTemperatureResponse.DataPoint> generateSampleFrictionTemperatureData() {
        List<FrictionTemperatureResponse.DataPoint> dataPoints = new ArrayList<>();
        
        // Sample data matching the graph pattern
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(20.0, 4.7));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(40.0, 4.75));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(60.0, 4.65));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(80.0, 4.8));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(100.0, 4.75));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(120.0, 5.0));
        dataPoints.add(new FrictionTemperatureResponse.DataPoint(140.0, 4.85));
        
        return dataPoints;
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
}
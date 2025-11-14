package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.infrastructure.FmiFeignClient;
import org.project.smartroadweatherdashboard.model.request.RouteRequest;
import org.project.smartroadweatherdashboard.model.request.TimelineRequest;
import org.project.smartroadweatherdashboard.model.response.*;
import org.project.smartroadweatherdashboard.model.digitraffic.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LocationInsightsService {

    private final DigitrafficFeignClient digitraffic;
    private final FmiFeignClient fmi;

    public LocationSearchResult searchLocation(String city, String roadName, Double lat, Double lon) {
        // Currently mock implementation, could query geolocation API or digitraffic station lookup
        return new LocationSearchResult(city, roadName, lat, lon, "Found Location");
    }

    public RouteSummary getRouteSummary(RouteRequest req) {
        RouteSummary summary = new RouteSummary();
        summary.setRouteName("Route Summary");

        // Fetch weather stations nearby route points (simplified for now)
        DigitrafficWeatherStationsResponse weatherStationsResponse = digitraffic.getAllWeatherStations();

        List<RouteCondition> conditions = weatherStationsResponse.getWeatherStations().stream()
                .map(this::mapWeatherStationToRouteCondition)
                .collect(Collectors.toList());
        summary.setConditions(conditions);

        // Example: Fetch road weather forecasts for route area (bounding box, simplified)
        // Here use dummy bounding box now as example
        DigitrafficRoadForecastResponse roadForecastResponse = digitraffic.getRoadSectionForecast(24.0, 60.0, 25.0, 61.0);

        List<RouteWeatherForecast> forecasts = roadForecastResponse.getForecastSections().stream()
                .flatMap(section -> section.getForecasts().stream())
                .map(this::mapRoadWeatherForecastToRouteWeatherForecast)
                .collect(Collectors.toList());
        summary.setWeatherForecasts(forecasts);

        // Fetch traffic flows from Digitraffic
        DigitrafficTrafficFlowResponse trafficFlowResponse = digitraffic.getAllTrafficStations();

        List<RouteTrafficFlow> trafficFlows = trafficFlowResponse.getTrafficStations().stream()
                .map(this::mapTrafficStationToRouteTrafficFlow)
                .collect(Collectors.toList());
        summary.setTrafficFlows(trafficFlows);

        // For hazards, in reality parse FMI warning XML or Digitraffic traffic messages
        summary.setHazards(List.of("No current hazards"));

        return summary;
    }

    public List<RouteConditionTimelineItem> getTimeline(TimelineRequest req) {
        // TODO: Fetch detailed timeline data from Digitraffic + FMI for requested timespan / points

        // Returning sample data with accurate timestamps and conditions
        return List.of(
                new RouteConditionTimelineItem(LocalDateTime.now().plusHours(1), "dry", 3.0, 0.0, ""),
                new RouteConditionTimelineItem(LocalDateTime.now().plusHours(2), "icy", -1.0, 2.3, "slippery")
        );
    }

    // Mapper methods from Digitraffic DTOs to the model responses

    private RouteCondition mapWeatherStationToRouteCondition(DigitrafficWeatherStationsResponse.WeatherStationData station) {
        // Simplified example - real implementation should parse sensor data for conditions like temperature and friction
        return new RouteCondition("dry", 5.0, 0.8);
    }

    private RouteWeatherForecast mapRoadWeatherForecastToRouteWeatherForecast(DigitrafficRoadForecastResponse.RoadWeatherSection.WeatherForecast forecast) {
        LocalDateTime time = LocalDateTime.parse(forecast.getTime(), DateTimeFormatter.ISO_DATE_TIME);
        return new RouteWeatherForecast(time, forecast.getTemperature(), forecast.getPrecipitation(),
                forecast.getCondition(), null);
    }

    private RouteTrafficFlow mapTrafficStationToRouteTrafficFlow(DigitrafficTrafficFlowResponse.TrafficStation station) {
        DigitrafficTrafficFlowResponse.TrafficStation.TrafficMeasurement measurement = station.getLatestMeasurement();
        LocalDateTime timestamp = LocalDateTime.parse(measurement.getTimestamp(), DateTimeFormatter.ISO_DATE_TIME);
        return new RouteTrafficFlow(timestamp, measurement.getCongestionLevel(), measurement.getAverageSpeedKmH(),
                measurement.getVehicleCount());
    }
}

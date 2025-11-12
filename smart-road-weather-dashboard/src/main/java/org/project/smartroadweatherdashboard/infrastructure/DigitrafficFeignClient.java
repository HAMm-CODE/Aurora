package org.project.smartroadweatherdashboard.infrastructure;

import org.project.smartroadweatherdashboard.model.digitraffic.*;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

// Digitraffic client
@FeignClient(name = "digitraffic", url = "https://tie.digitraffic.fi/api/v1")
public interface DigitrafficFeignClient {
    @GetMapping("/weather-stations")
    List<WeatherStation> getStations();

    @GetMapping("/road-weather/{roadSegmentId}")
    RoadCondition getRoadWeather(@PathVariable("roadSegmentId") String roadSegmentId);

    @GetMapping("/traffic-message")
    List<TrafficMessage> getTrafficMessages();

    @GetMapping("/congestion")
    CongestionLevel getCongestion();
}

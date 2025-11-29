package org.project.smartroadweatherdashboard.controller;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.model.response.FrictionTemperatureResponse;
import org.project.smartroadweatherdashboard.model.response.TrafficWeatherResponse;
import org.project.smartroadweatherdashboard.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {
    private final AnalyticsService analyticsService;

    /**
     * Get road friction vs temperature data for scatter plot
     */
    @GetMapping("/friction-temperature")
    public ResponseEntity<FrictionTemperatureResponse> getFrictionTemperatureData(
            @RequestParam String region,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(analyticsService.getFrictionTemperatureData(region, from, to));
    }

    /**
     * Get traffic volume vs weather condition data for analysis
     */
    @GetMapping("/traffic-weather")
    public ResponseEntity<TrafficWeatherResponse> getTrafficWeatherData(
            @RequestParam String region,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(analyticsService.getTrafficWeatherData(region, from, to));
    }
}

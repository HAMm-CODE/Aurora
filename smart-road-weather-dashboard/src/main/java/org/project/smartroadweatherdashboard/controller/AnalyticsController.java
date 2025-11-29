package org.project.smartroadweatherdashboard.controller;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.model.response.FrictionPoint;
import org.project.smartroadweatherdashboard.model.response.KitkaSensorResponse;
import org.project.smartroadweatherdashboard.model.response.TrafficWeatherResponse;
import org.project.smartroadweatherdashboard.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {
    private final AnalyticsService analyticsService;

    /**
     * Get road friction vs temperature data for scatter plot
     */
    @GetMapping("/friction-temperature")
    public ResponseEntity<List<FrictionPoint>> getFrictionTemperatureData(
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

    /**
     * Get friction data for a specific weather station
     */
    @GetMapping("/road/{stationId}/friction")
    public ResponseEntity<List<FrictionPoint>> getFriction(
            @PathVariable String stationId) {
        try {
            List<FrictionPoint> frictionData = analyticsService.getFrictionData(stationId);
            return ResponseEntity.ok(frictionData);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get KITKA sensor history for a specific weather station (last 6 hours)
     */
    @GetMapping("/stations/{stationId}/kitka")
    public ResponseEntity<KitkaSensorResponse> getKitkaSensorHistory(
            @PathVariable String stationId) {
        try {
            KitkaSensorResponse response = analyticsService.getKitkaSensorHistory(stationId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

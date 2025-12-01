package org.project.smartroadweatherdashboard.controller;


import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.model.digitraffic.WeatherStationsFeatureCollection;
import org.project.smartroadweatherdashboard.model.response.KitkaSensorResponse;
import org.project.smartroadweatherdashboard.service.AnalyticsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {
    private final AnalyticsService analyticsService;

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

    /**
     * Get all weather stations from Digitraffic API
     * Fetches data from https://tie.digitraffic.fi/api/weather/v1/stations
     */
    @GetMapping("/stations")
    public ResponseEntity<WeatherStationsFeatureCollection> getWeatherStations() {
        try {
            WeatherStationsFeatureCollection response = analyticsService.getWeatherStations();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

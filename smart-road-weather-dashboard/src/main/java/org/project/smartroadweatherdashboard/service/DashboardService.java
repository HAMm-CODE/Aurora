package org.project.smartroadweatherdashboard.service;

import lombok.RequiredArgsConstructor;
import org.project.smartroadweatherdashboard.infrastructure.DigitrafficFeignClient;
import org.project.smartroadweatherdashboard.infrastructure.FmiFeignClient;
import org.project.smartroadweatherdashboard.model.digitraffic.*;
import org.project.smartroadweatherdashboard.model.response.*;
import org.springframework.stereotype.Service;

import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.Unmarshaller;

import java.io.StringReader;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final DigitrafficFeignClient digitrafficClient;
    private final FmiFeignClient fmiClient;

    // Map endpoint logic
    public List<DashboardMapItem> getMapData() {
        List<WeatherStation> stations = digitrafficClient.getStations();
        // For demo, assign a default "dry" condition; can extend by fetching road conditions
        return stations.stream()
                .map(s -> new DashboardMapItem(s.getStationId(), s.getStationName(), s.getLatitude(), s.getLongitude(), "dry"))
                .collect(Collectors.toList());
    }

    // Weather summary parsing example (with dummy parser for brevity)
    public List<DashboardWeatherSummary> getWeatherSummaries() {
        try {
            String xml = fmiClient.getLatestWeather("Helsinki");
            JAXBContext context = JAXBContext.newInstance(org.project.smartroadweatherdashboard.model.fmi.FmiFeatureCollection.class);
            Unmarshaller unmarshaller = context.createUnmarshaller();
            StringReader reader = new StringReader(xml);
            org.project.smartroadweatherdashboard.model.fmi.FmiFeatureCollection collection =
                    (org.project.smartroadweatherdashboard.model.fmi.FmiFeatureCollection) unmarshaller.unmarshal(reader);

            // Map to DashboardWeatherSummary (simplified demo, real should extract actual values)
            return List.of(new DashboardWeatherSummary("Helsinki region", "sun", 5.0, 3.0, 0.0));
        } catch (Exception ex) {
            // Logging omitted for brevity
            return List.of(new DashboardWeatherSummary("Helsinki region", "unknown", 0.0, 0.0, 0.0));
        }
    }

    // Summary card combining sources (simplified)
    public DashboardSummaryCard getSummary() {
        double temperature = 5.0; // fetch from FMI realistically
        double friction = 0.5;    // from Digitraffic road conditions
        String congestion = digitrafficClient.getCongestion().getLevel();
        List<TrafficMessage> messages = digitrafficClient.getTrafficMessages();

        List<String> alerts = messages.stream()
                .filter(m -> m.getType().equalsIgnoreCase("accident") || m.getType().equalsIgnoreCase("closure"))
                .map(TrafficMessage::getDescription)
                .collect(Collectors.toList());

        if (alerts.isEmpty()) {
            alerts.add("No alerts");
        }

        return new DashboardSummaryCard(temperature, friction, congestion, alerts);
    }

    // Timeline data aggregator (simplified)
    public List<DashboardTimelineItem> getTimeline(String region, LocalDateTime from, LocalDateTime to) {
        // Build dummy data for demo
        return List.of(
                new DashboardTimelineItem(LocalDateTime.now().minusHours(2), 4.5, "temperature"),
                new DashboardTimelineItem(LocalDateTime.now().minusHours(1), 5.2, "temperature"),
                new DashboardTimelineItem(LocalDateTime.now(), 5.7, "temperature")
        );
    }
}

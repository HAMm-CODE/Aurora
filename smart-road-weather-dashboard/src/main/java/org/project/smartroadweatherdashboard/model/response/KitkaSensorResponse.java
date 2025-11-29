package org.project.smartroadweatherdashboard.model.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KitkaSensorResponse {
    private String stationId;
    private List<KitkaSensorData> kitkaSensors;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class KitkaSensorData {
        private String sensorId;
        private String name;
        private String shortName;
        private List<HistoryEntry> history;

        @Data
        @NoArgsConstructor
        @AllArgsConstructor
        public static class HistoryEntry {
            private String time; // ISO8601 timestamp
            private Double value; // Numeric value
        }
    }
}


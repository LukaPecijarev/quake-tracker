package mk.codeit.earthquake_tracker.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EarthquakeDto {
    private Long id;
    private String usgsId;
    private Double magnitude;
    private String magType;
    private String place;
    private String title;
    private Instant time;
    private Double latitude;
    private Double longitude;
    private Double depth;
    private String status;
    private String tsunami;
}
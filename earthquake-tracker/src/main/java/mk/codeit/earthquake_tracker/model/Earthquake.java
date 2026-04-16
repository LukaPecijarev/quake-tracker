package mk.codeit.earthquake_tracker.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "earthquakes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Earthquake {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String usgsId;

    private Double magnitude;

    private String magType;

    @Column(length = 500)
    private String place;

    @Column(length = 500)
    private String title;

    private Instant time;

    private Double latitude;

    private Double longitude;

    private Double depth;

    private String status;

    private String tsunami;
}
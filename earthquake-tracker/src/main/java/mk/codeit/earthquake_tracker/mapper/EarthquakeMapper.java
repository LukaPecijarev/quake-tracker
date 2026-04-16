package mk.codeit.earthquake_tracker.mapper;

import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.model.Earthquake;
import org.springframework.stereotype.Component;

@Component
public class EarthquakeMapper {

    public EarthquakeDto toDto(Earthquake earthquake) {
        return EarthquakeDto.builder()
                .id(earthquake.getId())
                .usgsId(earthquake.getUsgsId())
                .magnitude(earthquake.getMagnitude())
                .magType(earthquake.getMagType())
                .place(earthquake.getPlace())
                .title(earthquake.getTitle())
                .time(earthquake.getTime())
                .latitude(earthquake.getLatitude())
                .longitude(earthquake.getLongitude())
                .depth(earthquake.getDepth())
                .status(earthquake.getStatus())
                .tsunami(earthquake.getTsunami())
                .build();
    }

    public Earthquake toEntity(EarthquakeDto dto) {
        return Earthquake.builder()
                .usgsId(dto.getUsgsId())
                .magnitude(dto.getMagnitude())
                .magType(dto.getMagType())
                .place(dto.getPlace())
                .title(dto.getTitle())
                .time(dto.getTime())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .depth(dto.getDepth())
                .status(dto.getStatus())
                .tsunami(dto.getTsunami())
                .build();
    }
}
package mk.codeit.earthquake_tracker.service;

import mk.codeit.earthquake_tracker.client.UsgsApiClient;
import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.exception.EarthquakeNotFoundException;
import mk.codeit.earthquake_tracker.mapper.EarthquakeMapper;
import mk.codeit.earthquake_tracker.model.Earthquake;
import mk.codeit.earthquake_tracker.repository.EarthquakeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EarthquakeService {

    private static final Logger log = LoggerFactory.getLogger(EarthquakeService.class);

    private final EarthquakeRepository earthquakeRepository;
    private final UsgsApiClient usgsApiClient;
    private final EarthquakeMapper earthquakeMapper;

    @Value("${earthquake.filter.min-magnitude}")
    private double minMagnitude;

    public EarthquakeService(EarthquakeRepository earthquakeRepository,
            UsgsApiClient usgsApiClient,
            EarthquakeMapper earthquakeMapper) {
        this.earthquakeRepository = earthquakeRepository;
        this.usgsApiClient = usgsApiClient;
        this.earthquakeMapper = earthquakeMapper;
    }

    @Transactional
public List<EarthquakeDto> fetchAndStore() {
    List<EarthquakeDto> fetched = usgsApiClient.fetchEarthquakes();

    List<Earthquake> filtered = fetched.stream()
            .filter(dto -> dto.getMagnitude() != null && dto.getMagnitude() >= minMagnitude)
            .map(earthquakeMapper::toEntity)
            .toList();

    log.info("Fetched {} total events; {} pass magnitude >= {} filter.",
            fetched.size(), filtered.size(), minMagnitude);

    earthquakeRepository.deleteAllEarthquakes();
    earthquakeRepository.flush();
    List<Earthquake> saved = earthquakeRepository.saveAll(filtered);

    return saved.stream().map(earthquakeMapper::toDto).toList();
}

    public List<EarthquakeDto> getAll() {
        return earthquakeRepository.findAll()
                .stream()
                .map(earthquakeMapper::toDto)
                .toList();
    }

    public List<EarthquakeDto> getByMinMagnitude(double magnitude) {
        return earthquakeRepository.findByMagnitudeGreaterThan(magnitude)
                .stream()
                .map(earthquakeMapper::toDto)
                .toList();
    }

    public List<EarthquakeDto> getAfterTime(long epochMillis) {
        Instant threshold = Instant.ofEpochMilli(epochMillis);
        return earthquakeRepository.findByTimeAfter(threshold)
                .stream()
                .map(earthquakeMapper::toDto)
                .toList();
    }

    public List<EarthquakeDto> getFiltered(double magnitude, long epochMillis) {
        Instant threshold = Instant.ofEpochMilli(epochMillis);
        return earthquakeRepository.findByMagnitudeGreaterThanAndTimeAfter(magnitude, threshold)
                .stream()
                .map(earthquakeMapper::toDto)
                .toList();
    }

    @Transactional
    public void deleteById(Long id) {
        if (!earthquakeRepository.existsById(id)) {
            throw new EarthquakeNotFoundException(id);
        }
        earthquakeRepository.deleteById(id);
    }

    public List<EarthquakeDto> getByTimeRange(long startMillis, long endMillis) {
        Instant start = Instant.ofEpochMilli(startMillis);
        Instant end = Instant.ofEpochMilli(endMillis);
        return earthquakeRepository.findByTimeBetween(start, end)
                .stream()
                .map(earthquakeMapper::toDto)
                .toList();
    }
}
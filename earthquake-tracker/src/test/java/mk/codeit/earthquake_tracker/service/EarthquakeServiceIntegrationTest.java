package mk.codeit.earthquake_tracker.service;

import mk.codeit.earthquake_tracker.client.UsgsApiClient;
import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.exception.EarthquakeNotFoundException;
import mk.codeit.earthquake_tracker.mapper.EarthquakeMapper;
import mk.codeit.earthquake_tracker.model.Earthquake;
import mk.codeit.earthquake_tracker.repository.EarthquakeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
class EarthquakeServiceIntegrationTest {

    @Autowired
    private EarthquakeService earthquakeService;

    @Autowired
    private EarthquakeRepository earthquakeRepository;

    @MockBean
    private UsgsApiClient usgsApiClient;

    @Autowired
    private EarthquakeMapper earthquakeMapper;

    @BeforeEach
    void setUp() {
        earthquakeRepository.deleteAll();
    }

    private EarthquakeDto buildDto(String id, double mag, long timeMillis) {
        return EarthquakeDto.builder()
                .usgsId(id)
                .magnitude(mag)
                .magType("ml")
                .place("Test Location")
                .title("M " + mag + " - Test Location")
                .time(Instant.ofEpochMilli(timeMillis))
                .latitude(40.0)
                .longitude(-120.0)
                .depth(10.0)
                .status("reviewed")
                .tsunami("0")
                .build();
    }

    @Test
    @DisplayName("fetchAndStore should persist only earthquakes with magnitude >= 2.0")
    void fetchAndStore_filtersLowMagnitude() {
        List<EarthquakeDto> mockResponse = List.of(
                buildDto("eq1", 1.5, System.currentTimeMillis()),
                buildDto("eq2", 2.0, System.currentTimeMillis()),
                buildDto("eq3", 3.5, System.currentTimeMillis()),
                buildDto("eq4", 0.8, System.currentTimeMillis()));
        when(usgsApiClient.fetchEarthquakes()).thenReturn(mockResponse);

        List<EarthquakeDto> stored = earthquakeService.fetchAndStore();

        assertThat(stored).hasSize(2);
        assertThat(stored).allMatch(dto -> dto.getMagnitude() >= 2.0);
    }

    @Test
    @DisplayName("fetchAndStore should clear previous records before inserting new ones")
    void fetchAndStore_clearsPreviousRecords() {
        earthquakeRepository.save(Earthquake.builder()
                .usgsId("old-record")
                .magnitude(3.0)
                .place("Old Place")
                .build());
        assertThat(earthquakeRepository.count()).isEqualTo(1);

        when(usgsApiClient.fetchEarthquakes()).thenReturn(List.of(
                buildDto("new-eq1", 2.5, System.currentTimeMillis())));

        earthquakeService.fetchAndStore();

        List<Earthquake> all = earthquakeRepository.findAll();
        assertThat(all).hasSize(1);
        assertThat(all.get(0).getUsgsId()).isEqualTo("new-eq1");
    }

    @Test
    @DisplayName("getByMinMagnitude should return earthquakes above threshold")
    void getByMinMagnitude_returnsCorrectResults() {
        earthquakeRepository.saveAll(List.of(
                Earthquake.builder().usgsId("a").magnitude(1.0).place("A").build(),
                Earthquake.builder().usgsId("b").magnitude(3.0).place("B").build(),
                Earthquake.builder().usgsId("c").magnitude(5.0).place("C").build()));

        List<EarthquakeDto> result = earthquakeService.getByMinMagnitude(2.5);

        assertThat(result).hasSize(2);
        assertThat(result).allMatch(dto -> dto.getMagnitude() > 2.5);
    }

    @Test
    @DisplayName("getAfterTime should return earthquakes after given timestamp")
    void getAfterTime_returnsCorrectResults() {
        long now = System.currentTimeMillis();
        long oneHourAgo = now - 3_600_000L;
        long twoHoursAgo = now - 7_200_000L;

        earthquakeRepository.saveAll(List.of(
                Earthquake.builder().usgsId("old").magnitude(3.0).place("Old")
                        .time(Instant.ofEpochMilli(twoHoursAgo)).build(),
                Earthquake.builder().usgsId("recent").magnitude(3.0).place("Recent")
                        .time(Instant.ofEpochMilli(now)).build()));

        List<EarthquakeDto> result = earthquakeService.getAfterTime(oneHourAgo);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getUsgsId()).isEqualTo("recent");
    }

    @Test
    @DisplayName("deleteById should remove the record successfully")
    void deleteById_removesRecord() {
        Earthquake saved = earthquakeRepository.save(
                Earthquake.builder().usgsId("del1").magnitude(3.0).place("Del").build());

        earthquakeService.deleteById(saved.getId());

        assertThat(earthquakeRepository.existsById(saved.getId())).isFalse();
    }

    @Test
    @DisplayName("deleteById should throw EarthquakeNotFoundException for unknown id")
    void deleteById_throwsForUnknownId() {
        assertThatThrownBy(() -> earthquakeService.deleteById(99999L))
                .isInstanceOf(EarthquakeNotFoundException.class)
                .hasMessageContaining("99999");
    }
}
package mk.codeit.earthquake_tracker.client;

import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.exception.UsgsApiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsgsApiClientTest {

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private UsgsApiClient usgsApiClient;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(usgsApiClient, "objectMapper", new ObjectMapper());
        ReflectionTestUtils.setField(usgsApiClient, "usgsApiUrl",
                "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson");
    }

    @Test
    @DisplayName("fetchEarthquakes should parse valid GeoJSON correctly")
    void fetchEarthquakes_parsesValidGeoJson() {
        String validJson = """
                {
                  "features": [
                    {
                      "id": "eq1",
                      "properties": {
                        "mag": 3.5,
                        "magType": "ml",
                        "place": "Test Place",
                        "title": "M 3.5 - Test Place",
                        "time": 1700000000000,
                        "status": "reviewed",
                        "tsunami": 0
                      },
                      "geometry": {
                        "type": "Point",
                        "coordinates": [-120.0, 40.0, 10.0]
                      }
                    }
                  ]
                }
                """;

        when(restTemplate.getForObject(anyString(), eq(String.class))).thenReturn(validJson);

        List<EarthquakeDto> result = usgsApiClient.fetchEarthquakes();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getUsgsId()).isEqualTo("eq1");
        assertThat(result.get(0).getMagnitude()).isEqualTo(3.5);
        assertThat(result.get(0).getPlace()).isEqualTo("Test Place");
        assertThat(result.get(0).getLatitude()).isEqualTo(40.0);
        assertThat(result.get(0).getLongitude()).isEqualTo(-120.0);
        assertThat(result.get(0).getDepth()).isEqualTo(10.0);
    }

    @Test
    @DisplayName("fetchEarthquakes should skip malformed entries")
    void fetchEarthquakes_skipsMalformedEntries() {
        String jsonWithMalformed = """
                {
                  "features": [
                    {
                      "id": "eq1",
                      "properties": {
                        "mag": 3.5,
                        "magType": "ml",
                        "place": "Good Place",
                        "title": "M 3.5",
                        "time": 1700000000000,
                        "status": "reviewed",
                        "tsunami": 0
                      },
                      "geometry": {
                        "type": "Point",
                        "coordinates": [-120.0, 40.0, 10.0]
                      }
                    },
                    {
                      "properties": {},
                      "geometry": null
                    }
                  ]
                }
                """;

        when(restTemplate.getForObject(anyString(), eq(String.class))).thenReturn(jsonWithMalformed);

        List<EarthquakeDto> result = usgsApiClient.fetchEarthquakes();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getUsgsId()).isEqualTo("eq1");
    }

    @Test
    @DisplayName("fetchEarthquakes should throw UsgsApiException when API is unavailable")
    void fetchEarthquakes_throwsWhenApiUnavailable() {
        when(restTemplate.getForObject(anyString(), eq(String.class)))
                .thenThrow(new RestClientException("Connection refused"));

        assertThatThrownBy(() -> usgsApiClient.fetchEarthquakes())
                .isInstanceOf(UsgsApiException.class)
                .hasMessageContaining("Failed to reach USGS API");
    }

    @Test
    @DisplayName("fetchEarthquakes should throw UsgsApiException for empty response")
    void fetchEarthquakes_throwsForEmptyResponse() {
        when(restTemplate.getForObject(anyString(), eq(String.class))).thenReturn("");

        assertThatThrownBy(() -> usgsApiClient.fetchEarthquakes())
                .isInstanceOf(UsgsApiException.class)
                .hasMessageContaining("empty response");
    }

    @Test
    @DisplayName("fetchEarthquakes should throw UsgsApiException for invalid JSON")
    void fetchEarthquakes_throwsForInvalidJson() {
        when(restTemplate.getForObject(anyString(), eq(String.class))).thenReturn("not valid json");

        assertThatThrownBy(() -> usgsApiClient.fetchEarthquakes())
                .isInstanceOf(UsgsApiException.class);
    }
}
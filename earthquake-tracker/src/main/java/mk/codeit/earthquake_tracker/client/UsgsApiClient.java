package mk.codeit.earthquake_tracker.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.exception.UsgsApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Component
public class UsgsApiClient {

    private static final Logger log = LoggerFactory.getLogger(UsgsApiClient.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${usgs.api.url}")
    private String usgsApiUrl;

    public UsgsApiClient(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public List<EarthquakeDto> fetchEarthquakes() {
        String rawJson = fetchRawJson();
        return parseGeoJson(rawJson);
    }

    private String fetchRawJson() {
        try {
            String response = restTemplate.getForObject(usgsApiUrl, String.class);
            if (response == null || response.isBlank()) {
                throw new UsgsApiException("USGS API returned an empty response.");
            }
            return response;
        } catch (RestClientException ex) {
            throw new UsgsApiException("Failed to reach USGS API: " + ex.getMessage(), ex);
        }
    }

    private List<EarthquakeDto> parseGeoJson(String rawJson) {
        List<EarthquakeDto> result = new ArrayList<>();
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            JsonNode features = root.path("features");

            if (features.isMissingNode() || !features.isArray()) {
                throw new UsgsApiException("Invalid GeoJSON: 'features' array not found.");
            }

            for (JsonNode feature : features) {
                try {
                    result.add(parseFeature(feature));
                } catch (Exception ex) {
                    log.warn("Skipping malformed earthquake entry: {}", ex.getMessage());
                }
            }
        } catch (UsgsApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new UsgsApiException("Failed to parse GeoJSON response: " + ex.getMessage(), ex);
        }
        log.info("Successfully parsed {} earthquake entries from USGS API.", result.size());
        return result;
    }

    private EarthquakeDto parseFeature(JsonNode feature) {
        JsonNode properties = feature.path("properties");
        JsonNode geometry = feature.path("geometry");

        if (properties.isMissingNode()) {
            throw new IllegalArgumentException("Feature is missing 'properties' node.");
        }

        String usgsId = getTextOrNull(feature, "id");
        if (usgsId == null) {
            throw new IllegalArgumentException("Feature is missing 'id' field.");
        }

        Double magnitude = getDoubleOrNull(properties, "mag");
        String magType = getTextOrNull(properties, "magType");
        String place = getTextOrNull(properties, "place");
        String title = getTextOrNull(properties, "title");
        String status = getTextOrNull(properties, "status");
        String tsunami = properties.path("tsunami").isMissingNode()
                ? null
                : String.valueOf(properties.path("tsunami").asInt());

        Instant time = null;
        if (!properties.path("time").isMissingNode() && !properties.path("time").isNull()) {
            time = Instant.ofEpochMilli(properties.path("time").asLong());
        }

        Double latitude = null, longitude = null, depth = null;
        if (!geometry.isMissingNode() && geometry.path("coordinates").isArray()) {
            JsonNode coords = geometry.path("coordinates");
            if (coords.size() >= 2) {
                longitude = coords.get(0).asDouble();
                latitude = coords.get(1).asDouble();
            }
            if (coords.size() >= 3) {
                depth = coords.get(2).asDouble();
            }
        }

        return EarthquakeDto.builder()
                .usgsId(usgsId)
                .magnitude(magnitude)
                .magType(magType)
                .place(place)
                .title(title)
                .time(time)
                .latitude(latitude)
                .longitude(longitude)
                .depth(depth)
                .status(status)
                .tsunami(tsunami)
                .build();
    }

    private String getTextOrNull(JsonNode node, String field) {
        JsonNode child = node.path(field);
        return (child.isMissingNode() || child.isNull()) ? null : child.asText();
    }

    private Double getDoubleOrNull(JsonNode node, String field) {
        JsonNode child = node.path(field);
        return (child.isMissingNode() || child.isNull()) ? null : child.asDouble();
    }
}
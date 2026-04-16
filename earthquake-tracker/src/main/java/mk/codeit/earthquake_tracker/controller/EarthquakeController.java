package mk.codeit.earthquake_tracker.controller;

import mk.codeit.earthquake_tracker.dto.EarthquakeDto;
import mk.codeit.earthquake_tracker.service.EarthquakeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/earthquakes")
public class EarthquakeController {

    private final EarthquakeService earthquakeService;

    public EarthquakeController(EarthquakeService earthquakeService) {
        this.earthquakeService = earthquakeService;
    }

    @PostMapping("/fetch")
    public ResponseEntity<List<EarthquakeDto>> fetchAndStore() {
        List<EarthquakeDto> stored = earthquakeService.fetchAndStore();
        return ResponseEntity.ok(stored);
    }

    @GetMapping
    public ResponseEntity<List<EarthquakeDto>> getAll(
            @RequestParam(required = false) Double minMag,
            @RequestParam(required = false) Long after,
            @RequestParam(required = false) Long before) {
        List<EarthquakeDto> result;

        if (minMag != null && after != null) {
            result = earthquakeService.getFiltered(minMag, after);
        } else if (minMag != null) {
            result = earthquakeService.getByMinMagnitude(minMag);
        } else if (after != null && before != null) {
            result = earthquakeService.getByTimeRange(after, before);
        } else if (after != null) {
            result = earthquakeService.getAfterTime(after);
        } else {
            result = earthquakeService.getAll();
        }

        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        earthquakeService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
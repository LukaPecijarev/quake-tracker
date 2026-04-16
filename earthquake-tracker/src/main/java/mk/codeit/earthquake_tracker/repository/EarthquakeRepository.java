package mk.codeit.earthquake_tracker.repository;

import mk.codeit.earthquake_tracker.model.Earthquake;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.Instant;
import java.util.List;

@Repository
public interface EarthquakeRepository extends JpaRepository<Earthquake, Long> {

    List<Earthquake> findByMagnitudeGreaterThan(Double magnitude);

    List<Earthquake> findByTimeAfter(Instant time);

    List<Earthquake> findByMagnitudeGreaterThanAndTimeAfter(Double magnitude, Instant time);

    List<Earthquake> findByTimeBetween(Instant start, Instant end);

    boolean existsByUsgsId(String usgsId);

    @Modifying
    @Query("DELETE FROM Earthquake e")
    void deleteAllEarthquakes();
}
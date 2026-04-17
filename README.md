# QuakeTracker — Earthquake Tracker

---

## Project Setup Instructions

To run this project you will need the following installed on your machine:

- Java 21 or higher
- Maven 3.9 or higher
- Node.js 18 or higher
- PostgreSQL

---

## Database Configuration

Open your terminal and connect to PostgreSQL:

```bash
psql -U postgres
```

Run the following commands:

```sql
CREATE DATABASE earthquake_db;
ALTER USER postgres WITH PASSWORD 'postgres';
\q
```

Then open the file `earthquake-tracker/src/main/resources/application.properties` and update it to match your setup:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/earthquake_db
spring.datasource.username=postgres
spring.datasource.password=postgres
```
Note: The default configuration uses PostgreSQL on port 5432 
with password 'postgres'. If your setup differs, update 
application.properties accordingly.
The default PostgreSQL port is 5432. If you have multiple versions of PostgreSQL installed

The database table is created automatically when the backend starts for the first time — no manual SQL scripts needed.

---

## How to Run the Backend

Open a terminal, navigate to the backend folder and run:

```bash
cd earthquake-tracker
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`. Keep this terminal open while using the application.

---

## How to Run the Frontend

Open a second terminal, navigate to the frontend folder and run:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`. Open this URL in your browser. The `npm install` step is only needed the first time.

---

## Using the Application

Once both the backend and frontend are running, open `http://localhost:5173` in your browser. The earthquake list will be empty at first. Click the Fetch Latest button to load real-time earthquake data from USGS. The data will appear automatically after fetching.

You can use the Min Magnitude filter to show only earthquakes above a certain strength, and the Date/Time filter to show earthquakes after a specific time. Scrolling down will show detailed event cards, a seismic wave visualization, an emergency guide, and an interactive map with all earthquake locations.

---

## Running Tests

```bash
cd earthquake-tracker
mvn test
```

Tests use H2 in-memory database and Mockito — no external dependencies needed.

---

## Exception Handling

The application handles the following exceptions:

- If the USGS API is unavailable, a 503 error is returned with a clear message.
- If a requested earthquake record is not found, a 404 error is returned.
- If GeoJSON fields are invalid or missing, the entry is skipped and a warning is logged.
- All null values are handled safely throughout the parsing logic.

---

## Assumptions

The application uses the `all_hour.geojson` endpoint from USGS as specified in the assignment. If there are no earthquakes above magnitude 2.0 in the last hour, the list will appear empty — this is correct behavior, not a bug. Every fetch operation clears existing records before inserting new ones to avoid duplicates, since the USGS feed changes with every request.

---

## Optional Improvements Implemented

- Interactive map with color-coded markers using Leaflet.js
- Delete specific earthquake record
- Filter by time range (after + before)
- Combined magnitude and time filter
- Animated seismic wave visualization
- Emergency guide section with safety tips
- Background video for visual context
- Structured JSON error responses for all exceptions
- Unit tests in addition to integration tests

import { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

function getMagColor(mag) {
  if (!mag) return "#6b7280";
  if (mag >= 5.0) return "#ef4444";
  if (mag >= 3.5) return "#f97316";
  if (mag >= 2.0) return "#eab308";
  return "#22c55e";
}

function getMagRadius(mag) {
  if (!mag) return 6;
  if (mag >= 5.0) return 20;
  if (mag >= 3.5) return 14;
  if (mag >= 2.0) return 9;
  return 6;
}

function formatTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AnimatedMarkers({ earthquakes }) {
  return earthquakes
    .filter((eq) => eq.latitude && eq.longitude)
    .map((eq) => {
      const color = getMagColor(eq.magnitude);
      const radius = getMagRadius(eq.magnitude);
      return (
        <CircleMarker
          key={eq.id}
          center={[eq.latitude, eq.longitude]}
          radius={radius}
          pathOptions={{
            color: color,
            fillColor: color,
            fillOpacity: 0.35,
            weight: 2,
          }}
        >
          <Popup className="eq-popup">
            <div className="popup-inner">
              <div className="popup-mag" style={{ color }}>
                M {eq.magnitude?.toFixed(1) ?? "—"}
              </div>
              <div className="popup-place">{eq.place ?? "Unknown"}</div>
              <div className="popup-detail">
                Depth: {eq.depth?.toFixed(1) ?? "—"} km
              </div>
              <div className="popup-detail">Time: {formatTime(eq.time)}</div>
              <div className="popup-detail">Status: {eq.status ?? "—"}</div>
            </div>
          </Popup>
        </CircleMarker>
      );
    });
}

export default function MapSection({ earthquakes }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      },
      { threshold: 0.1 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="map-section fade-up" ref={sectionRef} id="map">
      <div className="map-inner">
        <div className="events-title-wrap">
          <h2 className="events-title">Earthquake Map</h2>
          <p className="events-subtitle">
            Click on a marker to see details · Color indicates magnitude
          </p>
        </div>

        <div className="map-legend">
          <div className="legend-item">
            <span className="legend-dot" style={{ background: "#22c55e" }} />
            <span>Micro (&lt;2.0)</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: "#eab308" }} />
            <span>Minor (2.0–3.5)</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: "#f97316" }} />
            <span>Strong (3.5–5.0)</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: "#ef4444" }} />
            <span>Major (5.0+)</span>
          </div>
        </div>

        <div className="map-container-wrap">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            className="leaflet-map"
            zoomControl={true}
            scrollWheelZoom={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            />
            <AnimatedMarkers earthquakes={earthquakes} />
          </MapContainer>
        </div>
      </div>
    </section>
  );
}

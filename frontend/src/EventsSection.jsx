import { useEffect, useRef } from "react";

function getMagColor(mag) {
  if (!mag) return "#6b7280";
  if (mag >= 5.0) return "#ef4444";
  if (mag >= 3.5) return "#f97316";
  if (mag >= 2.0) return "#eab308";
  return "#22c55e";
}

function getMagLabel(mag) {
  if (!mag) return "Unknown";
  if (mag >= 5.0) return "Major";
  if (mag >= 3.5) return "Strong";
  if (mag >= 2.0) return "Minor";
  return "Micro";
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

function EventCard({ eq, index }) {
  const ref = useRef(null);
  const circleRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          const circle = entry.target.querySelector("circle");
          if (circle) {
            setTimeout(
              () => {
                circle.style.strokeDashoffset = "0";
              },
              index * 100 + 200,
            );
          }
        }
      },
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const color = getMagColor(eq.magnitude);

  return (
    <div
      className="event-card"
      ref={ref}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="event-card-top">
        <div className="event-mag-circle">
          <svg viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r="29"
              stroke={color}
              style={{
                fill: "none",
                strokeWidth: "2.5",
                strokeLinecap: "round",
                strokeDasharray: "182",
                strokeDashoffset: "182",
                transition: "stroke-dashoffset 1.2s ease",
              }}
              ref={circleRef}
            />
          </svg>
          <span className="event-mag-value" style={{ color }}>
            {eq.magnitude?.toFixed(1) ?? "—"}
          </span>
          <span className="event-mag-label" style={{ color }}>
            {getMagLabel(eq.magnitude)}
          </span>
        </div>
        <div className="event-card-info">
          <p className="event-place">{eq.place ?? "Unknown location"}</p>
          <p className="event-time">{formatTime(eq.time)}</p>
        </div>
      </div>
      <div className="event-card-details">
        <div className="event-detail">
          <span className="detail-label">Depth</span>
          <span className="detail-value">{eq.depth?.toFixed(1) ?? "—"} km</span>
        </div>
        <div className="event-detail">
          <span className="detail-label">Type</span>
          <span className="detail-value">{eq.magType ?? "—"}</span>
        </div>
        <div className="event-detail">
          <span className="detail-label">Status</span>
          <span
            className="detail-value"
            style={{ color: eq.status === "reviewed" ? "#4ade80" : "#facc15" }}
          >
            {eq.status ?? "—"}
          </span>
        </div>
        <div className="event-detail">
          <span className="detail-label">Tsunami</span>
          <span className="detail-value">
            {eq.tsunami === "1" ? "⚠ Yes" : "No"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EventsSection({ earthquakes }) {
  const titleRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      },
      { threshold: 0.1 },
    );
    if (titleRef.current) observer.observe(titleRef.current);
    return () => observer.disconnect();
  }, []);

  const top6 = earthquakes.slice(0, 3);

  return (
    <section className="events-section" id="events">
      <div className="events-inner">
        <div className="events-title-wrap fade-up" ref={titleRef}>
          <h2 className="events-title">Recent Events</h2>
          <p className="events-subtitle">
            Latest seismic activity recorded in the past hour
          </p>
        </div>

        <div className="events-grid">
          {top6.length === 0 ? (
            <p className="events-empty">
              No events to display. Fetch latest data first.
            </p>
          ) : (
            top6.map((eq, i) => <EventCard key={eq.id} eq={eq} index={i} />)
          )}
        </div>
      </div>
    </section>
  );
}

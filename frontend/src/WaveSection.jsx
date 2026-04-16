import { useEffect, useRef, useState } from "react";

export default function WaveSection({ earthquakes }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  const latest = earthquakes[0];
  const mag = latest?.magnitude ?? 0;

  const waveColor =
    mag >= 5.0
      ? "#ef4444"
      : mag >= 3.5
        ? "#f97316"
        : mag >= 2.0
          ? "#eab308"
          : "#22c55e";

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="wave-section" ref={ref}>
      <div className="wave-video-wrap">
        <video
          className="wave-video"
          src="/src/assets/EarthquakeMap.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="wave-video-overlay" />
      </div>

      <div className="wave-inner">
        <div className={`wave-content ${visible ? "visible" : ""}`}>
          <div className="wave-left">
            <p className="brand-sub" style={{ color: waveColor }}>
              EPICENTER SIMULATION
            </p>
            <h2 className="events-title" style={{ marginBottom: "16px" }}>
              Seismic Wave Propagation
            </h2>
            <p
              className="events-subtitle"
              style={{ textAlign: "left", marginBottom: "32px" }}
            >
              Visualizing how seismic waves travel outward from the epicenter of
              the most recent earthquake event detected.
            </p>

            {latest ? (
              <div
                className="wave-info-box"
                style={{ borderColor: waveColor + "44" }}
              >
                <div className="wave-info-row">
                  <span className="wave-label">Location</span>
                  <span className="detail-value">{latest.place ?? "—"}</span>
                </div>
                <div className="wave-info-row">
                  <span className="wave-label">Magnitude</span>
                  <span className="detail-value" style={{ color: waveColor }}>
                    M {latest.magnitude?.toFixed(1) ?? "—"}
                  </span>
                </div>
                <div className="wave-info-row">
                  <span className="wave-label">Depth</span>
                  <span className="detail-value">
                    {latest.depth?.toFixed(1) ?? "—"} km
                  </span>
                </div>
                <div className="wave-info-row">
                  <span className="wave-label">Coordinates</span>
                  <span className="detail-value">
                    {latest.latitude?.toFixed(2) ?? "—"}°,{" "}
                    {latest.longitude?.toFixed(2) ?? "—"}°
                  </span>
                </div>
              </div>
            ) : (
              <div className="wave-info-box">
                <p style={{ color: "#6b7194", fontSize: "13px" }}>
                  No earthquake data. Click Fetch Latest.
                </p>
              </div>
            )}
          </div>

          <div className="wave-right">
            <div className="epicenter-wrap">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="wave-ring"
                  style={{
                    borderColor: waveColor,
                    animationDelay: `${i * 0.6}s`,
                    width: `${(i + 1) * 120}px`,
                    height: `${(i + 1) * 120}px`,
                  }}
                />
              ))}
              <div
                className="epicenter-dot"
                style={{
                  background: waveColor,
                  boxShadow: `0 0 30px ${waveColor}`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

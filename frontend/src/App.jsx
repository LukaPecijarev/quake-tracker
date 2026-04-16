import { useState, useEffect, useCallback } from "react";
import "./App.css";
import Navbar from "./Navbar";
import EventsSection from "./EventsSection";
import MapSection from "./MapSection";
import HelpSection from "./HelpSection";
import WaveSection from "./WaveSection";

const API_BASE = "http://localhost:8080/api/earthquakes";

function formatTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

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

export default function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [minMag, setMinMag] = useState("");
  const [afterTime, setAfterTime] = useState("");
  const [toast, setToast] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadEarthquakes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (minMag !== "" && !isNaN(parseFloat(minMag))) {
        params.append("minMag", parseFloat(minMag));
      }
      if (afterTime !== "") {
        const start = new Date(afterTime).getTime();
        const end = new Date(afterTime);
        end.setHours(23, 59, 59, 999);
        params.append("after", start);
        params.append("before", end.getTime());
      }
      const res = await fetch(`${API_BASE}?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEarthquakes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [minMag, afterTime]);

  useEffect(() => {
    loadEarthquakes();
  }, []);

  const handleFetch = async () => {
    setFetchLoading(true);
    try {
      const res = await fetch(`${API_BASE}/fetch`, { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEarthquakes(data);
      showToast(`Fetched ${data.length} earthquakes`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setEarthquakes((prev) => prev.filter((e) => e.id !== id));
      showToast("Record deleted");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleteId(null);
    }
  };

  const maxMag =
    earthquakes.length > 0
      ? Math.max(...earthquakes.map((e) => e.magnitude ?? 0)).toFixed(1)
      : "—";
  const avgMag =
    earthquakes.length > 0
      ? (
          earthquakes.reduce((s, e) => s + (e.magnitude ?? 0), 0) /
          earthquakes.length
        ).toFixed(2)
      : "—";
  const majorCount = earthquakes.filter(
    (e) => (e.magnitude ?? 0) >= 4.0,
  ).length;

  return (
    <div className="app">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <Navbar />

      <div className="hero-wrap" id="hero">
        <div className="layout">
          <div className="left-panel">
            <video
              className="bg-video"
              src="/src/assets/Globe.mp4"
              autoPlay
              loop
              muted
              playsInline
            />
            <div className="video-overlay" />
            <div className="left-content">
              <div className="brand">
                <p className="brand-sub">USGS REAL-TIME MONITOR</p>
                <h1 className="brand-title">QuakeTracker</h1>
                <p className="brand-desc">
                  Live earthquake data from around the world
                </p>
              </div>
              <div className="left-stats">
                <div className="left-stat">
                  <span className="left-stat-value">{earthquakes.length}</span>
                  <span className="left-stat-label">Total Events</span>
                </div>
                <div className="left-stat-divider" />
                <div className="left-stat">
                  <span
                    className="left-stat-value"
                    style={{ color: "#ef4444" }}
                  >
                    {maxMag}
                  </span>
                  <span className="left-stat-label">Max Magnitude</span>
                </div>
                <div className="left-stat-divider" />
                <div className="left-stat">
                  <span
                    className="left-stat-value"
                    style={{ color: "#f97316" }}
                  >
                    {avgMag}
                  </span>
                  <span className="left-stat-label">Average</span>
                </div>
                <div className="left-stat-divider" />
                <div className="left-stat">
                  <span
                    className="left-stat-value"
                    style={{ color: "#a78bfa" }}
                  >
                    {majorCount}
                  </span>
                  <span className="left-stat-label">M4.0+</span>
                </div>
              </div>
            </div>
          </div>

          <div className="right-panel">
            <div className="right-header">
              <h2 className="right-title">Recent Events</h2>
              <button
                className="btn-fetch"
                onClick={handleFetch}
                disabled={fetchLoading}
              >
                {fetchLoading ? <span className="spinner" /> : "↻"}
                {fetchLoading ? "Fetching..." : "Fetch Latest"}
              </button>
            </div>

            <div className="filter-row">
              <input
                type="number"
                className="filter-input"
                placeholder="Min magnitude..."
                min="0"
                max="10"
                step="0.1"
                value={minMag}
                onChange={(e) => setMinMag(e.target.value)}
              />
              <input
                type="datetime-local"
                className="filter-input"
                value={afterTime}
                onChange={(e) => setAfterTime(e.target.value)}
              />
              <button className="btn-apply" onClick={loadEarthquakes}>
                Filter
              </button>
              <button
                className="btn-clear"
                onClick={() => {
                  setMinMag("");
                  setAfterTime("");
                }}
              >
                Clear
              </button>
            </div>

            {error && <div className="error-banner">⚠ {error}</div>}

            <div className="eq-list">
              {loading ? (
                <div className="state-msg">
                  <div className="pulse-ring" />
                  <p>Loading...</p>
                </div>
              ) : earthquakes.length === 0 ? (
                <div className="state-msg">
                  <p>
                    No data. Click <strong>Fetch Latest</strong> to load.
                  </p>
                </div>
              ) : (
                earthquakes.map((eq) => (
                  <div key={eq.id} className="eq-card">
                    <div className="eq-card-left">
                      <span
                        className="eq-mag"
                        style={{
                          background: getMagColor(eq.magnitude) + "22",
                          color: getMagColor(eq.magnitude),
                          border: `1px solid ${getMagColor(eq.magnitude)}55`,
                        }}
                      >
                        {eq.magnitude?.toFixed(1) ?? "—"}
                      </span>
                      <span
                        className="eq-mag-label"
                        style={{ color: getMagColor(eq.magnitude) }}
                      >
                        {getMagLabel(eq.magnitude)}
                      </span>
                    </div>
                    <div className="eq-card-mid">
                      <p className="eq-place">
                        {eq.place ?? "Unknown location"}
                      </p>
                      <p className="eq-time">{formatTime(eq.time)}</p>
                    </div>
                    <div className="eq-card-right">
                      <p className="eq-depth">
                        {eq.depth?.toFixed(1) ?? "—"} km
                      </p>
                      {deleteId === eq.id ? (
                        <div className="confirm-row">
                          <button
                            className="btn-yes"
                            onClick={() => handleDelete(eq.id)}
                          >
                            ✓
                          </button>
                          <button
                            className="btn-no"
                            onClick={() => setDeleteId(null)}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn-del"
                          onClick={() => setDeleteId(eq.id)}
                        >
                          🗑
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <p className="footer-note">
              Data:{" "}
              <a
                href="https://earthquake.usgs.gov"
                target="_blank"
                rel="noreferrer"
              >
                USGS
              </a>
              {" · "} M ≥ 2.0 · Last hour
            </p>
          </div>
        </div>
      </div>

      <EventsSection earthquakes={earthquakes} />
      <WaveSection earthquakes={earthquakes} />
      <HelpSection />
      <MapSection earthquakes={earthquakes} />
    </div>
  );
}

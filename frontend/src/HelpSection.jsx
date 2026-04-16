import { useEffect, useRef } from "react";

const helpCards = [
  {
    icon: "🚨",
    title: "During an Earthquake",
    color: "#ef4444",
    tips: [
      "Drop, Cover, and Hold On",
      "Stay away from windows",
      "If indoors, stay inside",
      "If outdoors, move to open area",
    ],
  },
  {
    icon: "🏥",
    title: "After an Earthquake",
    color: "#f97316",
    tips: [
      "Check for injuries",
      "Inspect for gas leaks",
      "Be prepared for aftershocks",
      "Listen to emergency broadcasts",
    ],
  },
  {
    icon: "🎒",
    title: "Emergency Kit",
    color: "#eab308",
    tips: [
      "Water (1 gallon per person/day)",
      "3-day food supply",
      "First aid kit",
      "Flashlight & batteries",
    ],
  },
  {
    icon: "📡",
    title: "Stay Informed",
    color: "#4f6ef7",
    tips: [
      "Monitor USGS alerts",
      "Sign up for local alerts",
      "Know your evacuation routes",
      "Have an emergency plan",
    ],
  },
  {
    icon: "📞",
    title: "Emergency Contacts",
    color: "#22c55e",
    tips: [
      "Call 911 for emergencies",
      "Contact local civil protection",
      "FEMA Helpline: 1-800-621-3362",
      "Save contacts offline",
    ],
  },
  {
    icon: "🏠",
    title: "Protect Your Home",
    color: "#a78bfa",
    tips: [
      "Secure heavy furniture to walls",
      "Store breakables in low cabinets",
      "Know how to shut off utilities",
      "Get earthquake insurance",
    ],
  },
];

function HelpCard({ card, index }) {
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      },
      { threshold: 0.15 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="help-card event-card"
      ref={ref}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="help-card-header">
        <span className="help-icon">{card.icon}</span>
        <h3 className="help-title" style={{ color: card.color }}>
          {card.title}
        </h3>
      </div>
      <ul className="help-tips">
        {card.tips.map((tip, i) => (
          <li key={i} className="help-tip">
            <span className="help-dot" style={{ background: card.color }} />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HelpSection() {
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

  return (
    <section className="help-section" id="help">
      <div className="events-inner">
        <div className="events-title-wrap fade-up" ref={titleRef}>
          <h2 className="events-title">Emergency Guide</h2>
          <p className="events-subtitle">
            What to do before, during, and after an earthquake
          </p>
        </div>

        <div className="events-grid">
          {helpCards.map((card, i) => (
            <HelpCard key={i} card={card} index={i} />
          ))}
        </div>

        <div className="help-links">
          <a
            href="https://www.ready.gov/earthquakes"
            target="_blank"
            rel="noreferrer"
            className="help-link"
          >
            🌐 Ready.gov Earthquake Guide
          </a>
          <a
            href="https://earthquake.usgs.gov"
            target="_blank"
            rel="noreferrer"
            className="help-link"
          >
            📊 USGS Earthquake Hazards
          </a>
          <a
            href="https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/earthquake.html"
            target="_blank"
            rel="noreferrer"
            className="help-link"
          >
            🔴 Red Cross Earthquake Safety
          </a>
        </div>
      </div>
    </section>
  );
}

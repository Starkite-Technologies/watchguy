"use client";

import { useEffect, useRef } from "react";

/**
 * A large, faint watch dial behind the hero text. Its hands show the
 * visitor's own time and the seconds hand sweeps live.
 * Pure CSS animation; this component only sets the starting angles.
 */
export function HeroDial() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const now = new Date();
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    el.style.setProperty("--sec", `-${s}s`);
    el.style.setProperty("--min", `-${m * 60}s`);
    el.style.setProperty("--hour", `-${h * 3600}s`);
    el.classList.add("is-live");
  }, []);
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="hero-dial" ref={ref} aria-hidden="true">
      <svg viewBox="-100 -100 200 200">
        <circle r="98" className="hero-dial-ring" />
        <circle r="88" className="hero-dial-ring faint" />
        <g className="hero-dial-guilloche">
          {Array.from({ length: 36 }, (_, i) => (
            <circle
              key={i}
              r="30"
              cx="0"
              cy="-30"
              transform={`rotate(${i * 10})`}
            />
          ))}
        </g>
        {ticks.map((i) => (
          <line
            key={i}
            x1="0"
            x2="0"
            y1={i % 5 ? -92 : -95}
            y2={i % 5 ? -88 : -82}
            className={i % 5 ? "tick" : "tick major"}
            transform={`rotate(${i * 6})`}
          />
        ))}
      </svg>
      <span className="hero-hand hour" />
      <span className="hero-hand minute" />
      <span className="hero-hand second" />
      <span className="hero-dial-pin" />
    </div>
  );
}

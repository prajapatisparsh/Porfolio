"use client";
import { useEffect, useState } from "react";
import { initSound, isMuted, play, setMuted } from "@/lib/sound";

// Sound is off until the visitor turns it on. The choice is remembered on this device.
const KEY = "sp-sound";
export function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    initSound();
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "on"; } catch { /* storage blocked */ }
    if (saved) { setMuted(false); setOn(true); }
  }, []);
  const toggle = () => {
    const next = isMuted();
    setMuted(!next); setOn(next);
    try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* storage blocked */ }
    if (next) { play("click"); play("hall"); }
  };
  return (
    <button type="button" className="sound-toggle" aria-pressed={on} onClick={toggle} aria-label={on ? "Sound on. Turn sound off" : "Sound off. Turn sound on"}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor" />
        {on ? <path d="M11.5 5.2a4 4 0 0 1 0 5.6M13.3 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" strokeWidth="1.3" /> : <path d="M11 6l4 4m0-4l-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />}
      </svg>
      <span>{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

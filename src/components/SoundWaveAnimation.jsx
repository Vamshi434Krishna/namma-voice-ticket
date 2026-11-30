import React from "react";

export default function SoundWaveAnimation({ isListening, label }) {
  return (
    <div className="soundwave-container" aria-label="Listening soundwaves">
      <div className="soundwave-bars">
        <span className={`bar ${isListening ? "anim-1" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-2" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-3" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-4" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-5" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-4" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-3" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-2" : ""}`}></span>
        <span className={`bar ${isListening ? "anim-1" : ""}`}></span>
      </div>
      {label && <p className="soundwave-label">{label}</p>}
    </div>
  );
}

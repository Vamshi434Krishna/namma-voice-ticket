import React, { useState } from "react";
import { Mic, MapPin, Navigation, Sparkles, AlertCircle, ArrowRight } from "lucide-react";
import SoundWaveAnimation from "./SoundWaveAnimation";
import { BANGALORE_HUBS } from "../data/transitData";

export default function StateIdleListen({
  isListening,
  interimText,
  unrecognizedSpeech,
  onStartListening,
  onStopListening,
  onSimulateSpeech,
  onSelectDestinationHub,
  detectedOrigin,
  detectedDest,
  gpsLocationName,
  selectedLang
}) {
  const [showTester, setShowTester] = useState(false);
  const [manualQuery, setManualQuery] = useState("");

  // Popular quick hubs for 1-tap booking
  const popularHubs = [
    BANGALORE_HUBS.find(h => h.id === "majestic"),
    BANGALORE_HUBS.find(h => h.id === "whitefield"),
    BANGALORE_HUBS.find(h => h.id === "electronic_city"),
    BANGALORE_HUBS.find(h => h.id === "silk_board"),
    BANGALORE_HUBS.find(h => h.id === "koramangala"),
    BANGALORE_HUBS.find(h => h.id === "jayanagar")
  ].filter(Boolean);

  // Preset voice test scenarios from the specification
  const testPhrases = [
    {
      label: "Kanglish (Majestic to E-City)",
      text: "Majestic inda Electronic City ge one ticket kodi",
      desc: "Code-mixed Kannada + English"
    },
    {
      label: "Hinglish (Indiranagar Metro)",
      text: "Indiranagar metro station jana hai",
      desc: "Hindi + English destination"
    },
    {
      label: "Kannada (Jayanagar to Marathahalli)",
      text: "Jayanagar 4th Block inda Marathahalli",
      desc: "Colloquial 4th block + ORR"
    },
    {
      label: "English (Indiranagar to Majestic)",
      text: "I am at Indiranagar, want to go to Majestic",
      desc: "Standard Indian English"
    },
    {
      label: "BMTC Bus (Silk Board to Hebbal)",
      text: "Silk Board junction se Hebbal",
      desc: "Bus 500D Outer Ring Road link"
    },
    {
      label: "2 Tickets (Kempegowda to Whitefield)",
      text: "Kempegowda inda Whitefield ge eradu ticket",
      desc: "Multi-passenger Purple line"
    },
    {
      label: "Missing Origin (To Whitefield)",
      text: "To Whitefield",
      desc: "Auto-infers origin via GPS"
    },
    {
      label: "Ambiguous (Electronic City)",
      text: "Electronic City",
      desc: "Triggers Phase 1 vs Phase 2 prompt"
    },
    {
      label: "High Noise Scenario 🔊",
      text: "SIMULATE_NOISE_EDGE_CASE",
      desc: "Triggers aggressive VAD & ear-cupping alert"
    }
  ];

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualQuery.trim()) {
      onSimulateSpeech(manualQuery.trim());
      setManualQuery("");
    }
  };

  return (
    <div className="state-screen idle-listen-screen">
      {/* GPS Location Pill */}
      <div className="gps-pill" title="Current inferred location">
        <Navigation size={16} className="gps-icon" />
        <span>ನಿಮ್ಮ ಸ್ಥಳ / Current: <strong>{gpsLocationName || "Indiranagar"}</strong></span>
      </div>

      {/* Main Mic Button */}
      <div className="mic-hero-container">
        <button
          className={`giant-mic-button ${isListening ? "listening-pulse" : "idle-pulse"}`}
          onClick={isListening ? onStopListening : onStartListening}
          aria-label={isListening ? "Listening... Tap to stop" : "Tap and Speak"}
        >
          <div className="mic-circle-outer">
            <div className="mic-circle-inner">
              <Mic size={56} strokeWidth={2.5} color="#FFFFFF" />
            </div>
          </div>
          <span className="mic-main-text">
            {isListening ? "ಆಲಿಸುತ್ತಿದೆ... / Listening..." : "Tap & Speak / ಒತ್ತಿ ಮಾತನಾಡಿ"}
          </span>
          <span className="mic-sub-text">
            {isListening ? "Say where you want to go" : "ಯಾವ ಊರಿಗೆ ಹೋಗಬೇಕು ಹೇಳಿ"}
          </span>
        </button>
      </div>

      {/* Live Soundwave Feedback while listening */}
      {isListening && (
        <SoundWaveAnimation
          isListening={true}
          label={interimText ? `"${interimText}"` : "ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ... (Listening)"}
        />
      )}

      {/* Unrecognized Speech Notice (Non-blocking: helps user instead of failing) */}
      {unrecognizedSpeech && !isListening && (
        <div className="unrecognized-notice-box">
          <AlertCircle size={20} color="#D97706" />
          <div className="notice-content">
            <span>"{unrecognizedSpeech}"</span>
            <p className="notice-sub">ಕೆಳಗಿನ ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ / Tap destination below or speak again</p>
          </div>
        </div>
      )}

      {/* 1-Tap Quick Hub Selectors */}
      <div className="quick-hubs-section">
        <span className="quick-hubs-title">ಜನಪ್ರಿಯ ನಿಲ್ದಾಣಗಳು / Quick Destinations:</span>
        <div className="quick-hubs-grid">
          {popularHubs.map(hub => (
            <button
              key={hub.id}
              className="quick-hub-chip"
              onClick={() => onSelectDestinationHub(hub)}
            >
              <MapPin size={14} color="#0070AD" />
              <span>{hub.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fallback Type / Search Bar */}
      <form onSubmit={handleManualSubmit} className="type-input-form">
        <input
          type="text"
          className="type-input"
          placeholder="ಅಥವಾ ನಿಲ್ದಾಣದ ಹೆಸರನ್ನು ಬರೆಯಿರಿ (Type stop name)..."
          value={manualQuery}
          onChange={(e) => setManualQuery(e.target.value)}
        />
        <button type="submit" className="type-submit-btn" aria-label="Search Stop">
          <ArrowRight size={18} />
        </button>
      </form>

      {/* Preset Voice Test Scenarios Drawer */}
      <div className="tester-drawer-container">
        <button
          className="tester-toggle-btn"
          onClick={() => setShowTester(!showTester)}
        >
          <Sparkles size={16} />
          <span>{showTester ? "Hide Voice Sample Phrases ▲" : "Try Sample Bangalore Spoken Phrases ▼"}</span>
        </button>

        {showTester && (
          <div className="tester-phrases-grid">
            <p className="tester-note">
              Click any sample phrase to test Kanglish, accents, GPS fallback, or noisy traffic:
            </p>
            {testPhrases.map((phrase, idx) => (
              <button
                key={idx}
                className="phrase-btn"
                onClick={() => {
                  onSimulateSpeech(phrase.text);
                  setShowTester(false);
                }}
              >
                <div className="phrase-header">
                  <strong>{phrase.label}</strong>
                  <span className="phrase-desc">{phrase.desc}</span>
                </div>
                <div className="phrase-text">"{phrase.text}"</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

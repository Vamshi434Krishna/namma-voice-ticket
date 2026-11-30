import React, { useState } from "react";
import { Mic, MapPin, Navigation, Sparkles, AlertTriangle } from "lucide-react";
import SoundWaveAnimation from "./SoundWaveAnimation";

export default function StateIdleListen({
  isListening,
  interimText,
  onStartListening,
  onStopListening,
  onSimulateSpeech,
  detectedOrigin,
  detectedDest,
  gpsLocationName,
  selectedLang
}) {
  const [showTester, setShowTester] = useState(false);

  // Preset voice test scenarios from the product specification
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

  return (
    <div className="state-screen idle-listen-screen">
      {/* GPS Location Pill */}
      <div className="gps-pill" title="Current inferred location">
        <Navigation size={18} className="gps-icon" />
        <span>ನಿಮ್ಮ ಸ್ಥಳ / Current: <strong>{gpsLocationName || "Indiranagar, Bengaluru"}</strong></span>
      </div>

      {/* Main Mic Button (covers 60% viewport when idle) */}
      <div className="mic-hero-container">
        <button
          className={`giant-mic-button ${isListening ? "listening-pulse" : "idle-pulse"}`}
          onClick={isListening ? onStopListening : onStartListening}
          aria-label={isListening ? "Listening... Tap to stop" : "Tap and Speak"}
        >
          <div className="mic-circle-outer">
            <div className="mic-circle-inner">
              <Mic size={72} strokeWidth={2.5} color="#FFFFFF" />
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
          label={interimText ? `"${interimText}"` : "ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ..."}
        />
      )}

      {/* Detected Origin / Destination Preview Cards if extracted */}
      {(detectedOrigin || detectedDest) && !isListening && (
        <div className="location-preview-cards">
          {detectedOrigin && (
            <div className="loc-card origin-card">
              <MapPin size={24} color="#2E7D32" />
              <div>
                <span className="loc-tag">ಹೊರಡುವ ಸ್ಥಳ / From:</span>
                <p className="loc-name">{detectedOrigin.name} ({detectedOrigin.kannadaName})</p>
              </div>
            </div>
          )}
          {detectedDest && (
            <div className="loc-card dest-card">
              <MapPin size={24} color="#DD1D46" />
              <div>
                <span className="loc-tag">ತಲುಪುವ ಸ್ಥಳ / To:</span>
                <p className="loc-name">{detectedDest.name} ({detectedDest.kannadaName})</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Prototype Voice Scenarios Drawer Toggle */}
      <div className="tester-drawer-container">
        <button
          className="tester-toggle-btn"
          onClick={() => setShowTester(!showTester)}
        >
          <Sparkles size={18} />
          <span>{showTester ? "Hide Voice Test Phrases ▲" : "Try Sample Bangalore Spoken Phrases ▼"}</span>
        </button>

        {showTester && (
          <div className="tester-phrases-grid">
            <p className="tester-note">
              Click any sample phrase below to test Kanglish, Hinglish, accents, GPS fallback, or noisy traffic:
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

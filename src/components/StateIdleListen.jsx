import React, { useState } from "react";
import { Mic, MapPin, Navigation, Sparkles, AlertCircle, ArrowRight, ChevronDown, Check } from "lucide-react";
import SoundWaveAnimation from "./SoundWaveAnimation";
import { BANGALORE_HUBS } from "../data/transitData";

const LOCALIZED_MIC_PROMPTS = {
  "kn-IN": { main: "ಒತ್ತಿ ಮಾತನಾಡಿ", sub: "ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು ಎಂದು ಹೇಳಿ" },
  "en-IN": { main: "Tap & Speak", sub: "Say where you want to go" },
  "hi-IN": { main: "दबाएं और बोलें", sub: "बताएं कहाँ जाना है" },
  "ta-IN": { main: "அழுத்திப் பேசுங்கள்", sub: "எங்கே போக வேண்டும் என்று சொல்லுங்கள்" },
  "te-IN": { main: "నొక్కి మాట్లాడండి", sub: "మీరు ఎక్కడికి వెళ్లాలో చెప్పండి" }
};

export default function StateIdleListen({
  isListening,
  interimText,
  unrecognizedSpeech,
  speechNotice,
  onStartListening,
  onStopListening,
  onSimulateSpeech,
  onSelectDestinationHub,
  onChangeOriginHub,
  gpsLocation,
  selectedLang
}) {
  const [showTester, setShowTester] = useState(false);
  const [showOriginPicker, setShowOriginPicker] = useState(false);
  const [manualQuery, setManualQuery] = useState("");

  const micCopy = LOCALIZED_MIC_PROMPTS[selectedLang?.code] || LOCALIZED_MIC_PROMPTS["kn-IN"];

  // Popular quick hubs for 1-tap booking (excluding current origin)
  const popularHubs = [
    BANGALORE_HUBS.find(h => h.id === "majestic"),
    BANGALORE_HUBS.find(h => h.id === "whitefield"),
    BANGALORE_HUBS.find(h => h.id === "electronic_city"),
    BANGALORE_HUBS.find(h => h.id === "silk_board"),
    BANGALORE_HUBS.find(h => h.id === "koramangala"),
    BANGALORE_HUBS.find(h => h.id === "jayanagar"),
    BANGALORE_HUBS.find(h => h.id === "indiranagar")
  ]
    .filter(h => h && h.id !== gpsLocation?.id)
    .slice(0, 6);

  const testPhrases = [
    {
      label: "Kanglish (Majestic → E-City)",
      text: "Majestic inda Electronic City ge one ticket kodi",
      desc: "Code-mixed Kannada + English"
    },
    {
      label: "Hinglish (Indiranagar Metro)",
      text: "Indiranagar metro station jana hai",
      desc: "Hindi + English destination"
    },
    {
      label: "Kannada (Jayanagar → Marathahalli)",
      text: "Jayanagar 4th Block inda Marathahalli",
      desc: "Colloquial 4th block + ORR"
    },
    {
      label: "Kannada Script (ಮೆಜೆಸ್ಟಿಕ್ → ವೈಟ್‌ಫೀಲ್ಡ್)",
      text: "ಮೆಜೆಸ್ಟಿಕ್ ಇಂದ ವೈಟ್‌ಫೀಲ್ಡ್ ಗೆ",
      desc: "Pure Kannada Unicode script"
    },
    {
      label: "English (Indiranagar → Majestic)",
      text: "I am at Indiranagar, want to go to Majestic",
      desc: "Standard Indian English"
    },
    {
      label: "BMTC Bus (Silk Board → Hebbal)",
      text: "Silk Board junction se Hebbal",
      desc: "Bus 500D Outer Ring Road link"
    },
    {
      label: "2 Tickets (Kempegowda → Whitefield)",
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
      desc: "Triggers VAD & ear-cupping alert"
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
      {/* Interactive GPS Current Location Pill */}
      <div className="origin-selector-wrapper">
        <button
          type="button"
          className="gps-pill gps-pill-btn"
          onClick={() => setShowOriginPicker(!showOriginPicker)}
          title="Tap to change your starting station"
        >
          <Navigation size={15} className="gps-icon" />
          <span>
            ಹೊರಡುವ ಸ್ಥಳ / From: <strong>{gpsLocation?.name || "Indiranagar"}</strong>
          </span>
          <ChevronDown size={15} className={`chevron-rot ${showOriginPicker ? "open" : ""}`} />
        </button>

        {showOriginPicker && (
          <div className="origin-picker-dropdown" role="listbox" aria-label="Choose starting hub">
            <div className="origin-picker-header">Select your starting stop / ಹೊರಡುವ ನಿಲ್ದಾಣ:</div>
            <div className="origin-picker-grid">
              {BANGALORE_HUBS.map(hub => {
                const isSelected = hub.id === gpsLocation?.id;
                return (
                  <button
                    type="button"
                    key={hub.id}
                    className={`origin-option-chip ${isSelected ? "selected" : ""}`}
                    onClick={() => {
                      onChangeOriginHub(hub);
                      setShowOriginPicker(false);
                    }}
                  >
                    <span>{hub.name}</span>
                    {isSelected && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Giant Pulsing Mic Stage */}
      <div className="mic-hero-container">
        <div className={`mic-ripple-ring ${isListening ? "active" : ""}`}>
          <button
            type="button"
            className={`giant-mic-button ${isListening ? "listening-pulse" : "idle-pulse"}`}
            onClick={isListening ? onStopListening : onStartListening}
            aria-label={isListening ? "Listening... Tap to stop" : "Tap and Speak"}
          >
            <div className="mic-circle-inner">
              <Mic size={52} strokeWidth={2.5} color="#FFFFFF" />
            </div>
            <span className="mic-main-text">
              {isListening ? "ಆಲಿಸುತ್ತಿದೆ... / Listening..." : `${micCopy.main} / ಒತ್ತಿ ಮಾತನಾಡಿ`}
            </span>
            <span className="mic-sub-text">
              {isListening ? "Tap again when finished" : micCopy.sub}
            </span>
          </button>
        </div>
      </div>

      {/* Live Soundwave Feedback while listening */}
      {isListening && (
        <SoundWaveAnimation
          isListening={true}
          label={interimText ? `"${interimText}"` : "ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ... (Listening)"}
        />
      )}

      {/* Speech / Unrecognized Notice */}
      {(unrecognizedSpeech || speechNotice) && !isListening && (
        <div className="unrecognized-notice-box" role="alert">
          <AlertCircle size={20} color="#D97706" className="notice-icon" />
          <div className="notice-content">
            <span>{unrecognizedSpeech ? `"${unrecognizedSpeech}"` : speechNotice}</span>
            <p className="notice-sub">ಕೆಳಗಿನ ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ / Tap destination below or speak again</p>
          </div>
        </div>
      )}

      {/* 1-Tap Quick Hub Selectors (2-column accessible cards) */}
      <div className="quick-hubs-section">
        <span className="quick-hubs-title">ಜನಪ್ರಿಯ ನಿಲ್ದಾಣಗಳು / Quick Destinations</span>
        <div className="quick-hubs-grid">
          {popularHubs.map(hub => (
            <button
              type="button"
              key={hub.id}
              className="quick-hub-chip"
              onClick={() => onSelectDestinationHub(hub)}
            >
              <span className="hub-line-dot" style={{ backgroundColor: hub.metroColor }} />
              <div className="hub-chip-text">
                <strong>{hub.name}</strong>
                <span>{hub.kannadaName.split(" ")[0]}</span>
              </div>
              <MapPin size={14} className="hub-pin-icon" />
            </button>
          ))}
        </div>
      </div>

      {/* Fallback Type / Search Bar */}
      <form onSubmit={handleManualSubmit} className="type-input-form">
        <input
          type="text"
          className="type-input"
          placeholder="ಅಥವಾ ನಿಲ್ದಾಣ ಟೈಪ್ ಮಾಡಿ (e.g., Majestic to Whitefield)..."
          value={manualQuery}
          onChange={(e) => setManualQuery(e.target.value)}
        />
        <button type="submit" className="type-submit-btn" aria-label="Search Stop">
          <ArrowRight size={20} />
        </button>
      </form>

      {/* Preset Voice Test Scenarios Drawer */}
      <div className="tester-drawer-container">
        <button
          type="button"
          className="tester-toggle-btn"
          onClick={() => setShowTester(!showTester)}
        >
          <Sparkles size={15} />
          <span>{showTester ? "Hide Voice Sample Phrases ▲" : "Try Sample Bangalore Spoken Phrases ▼"}</span>
        </button>

        {showTester && (
          <div className="tester-phrases-grid">
            <p className="tester-note">
              Tap any phrase to test Kannada, Kanglish, Hinglish, GPS fallback, or high-noise handling:
            </p>
            {testPhrases.map((phrase, idx) => (
              <button
                type="button"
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

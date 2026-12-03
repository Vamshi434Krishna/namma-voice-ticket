import React from "react";
import { Volume2, RotateCcw, Wifi, WifiOff, Bus, Train } from "lucide-react";
import { SUPPORTED_LANGUAGES, APP_STATES } from "../types/states";

const STEP_ITEMS = [
  { id: "speak", label: "Speak", kannada: "ಹೇಳಿ" },
  { id: "confirm", label: "Route", kannada: "ಮಾರ್ಗ" },
  { id: "pay", label: "Pay", kannada: "ಪಾವತಿ" },
  { id: "ticket", label: "Ticket", kannada: "ಟಿಕೆಟ್" }
];

function getStepIndex(state) {
  switch (state) {
    case APP_STATES.IDLE_LISTEN:
    case APP_STATES.DISAMBIGUATE_FALLBACK:
      return 0;
    case APP_STATES.CONFIRM_ROUTE:
      return 1;
    case APP_STATES.PAYMENT_GATEWAY:
      return 2;
    case APP_STATES.ACTIVE_QR_TICKET:
      return 3;
    default:
      return 0;
  }
}

export default function HeaderBar({
  currentState,
  selectedLang,
  onSelectLang,
  onReplayAudio,
  onResetApp,
  isOffline,
  onToggleOffline,
  lastAudioPrompt
}) {
  const activeStep = getStepIndex(currentState);

  return (
    <header className="header-bar">
      <div className="header-top">
        <div className="brand" onClick={onResetApp} title="Namma Voice Ticket - Start Over" role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onResetApp()}>
          <div className="transit-badges">
            <span className="badge metro-badge" title="Namma Metro"><Train size={12} /> Metro</span>
            <span className="badge bus-badge" title="BMTC"><Bus size={12} /> BMTC</span>
          </div>
          <h1 className="app-title">
            ನಮ್ಮ Voice Ticket
          </h1>
        </div>

        <div className="header-actions">
          {/* Offline / Online network simulator */}
          <button
            type="button"
            className={`icon-btn network-btn ${isOffline ? "offline" : "online"}`}
            onClick={onToggleOffline}
            title={isOffline ? "Offline Mode Active (Cached)" : "Online Mode"}
            aria-label={isOffline ? "Offline Mode Active" : "Online Mode Active"}
          >
            {isOffline ? <WifiOff size={18} color="#DC2626" /> : <Wifi size={18} color="#16A34A" />}
          </button>

          {/* Repeat / Replay Audio Button */}
          <button
            type="button"
            className="icon-btn repeat-btn pulse-glow"
            onClick={onReplayAudio}
            title="Repeat / ಮತ್ತೆ ಹೇಳಿ"
            aria-label="Repeat Audio Instruction"
          >
            <Volume2 size={18} />
            <span className="repeat-text">ಮತ್ತೆ ಹೇಳಿ</span>
          </button>

          {/* Reset / Start Over Button */}
          {currentState !== APP_STATES.IDLE_LISTEN && (
            <button
              type="button"
              className="icon-btn reset-btn"
              onClick={onResetApp}
              title="Start Over"
              aria-label="Start Over"
            >
              <RotateCcw size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 4-Step Linear Booking Progress Indicator */}
      <nav className="step-progress-bar" aria-label="Booking progress">
        {STEP_ITEMS.map((step, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;
          return (
            <div
              key={step.id}
              className={`step-node ${isCurrent ? "current" : ""} ${isDone ? "done" : ""}`}
            >
              <span className="step-dot">{isDone ? "✓" : idx + 1}</span>
              <span className="step-label">{step.label}</span>
            </div>
          );
        })}
      </nav>

      {/* Language Quick Switcher */}
      <div className="language-strip">
        <div className="lang-pills">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              type="button"
              key={lang.code}
              className={`lang-pill ${selectedLang.code === lang.code ? "active" : ""}`}
              onClick={() => onSelectLang(lang)}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Synchronized Live Audio-Visual Bar */}
      {lastAudioPrompt && (
        <div className="audio-banner" role="status" aria-live="polite">
          <Volume2 size={16} className="speaking-icon" />
          <span className="audio-text">"{lastAudioPrompt}"</span>
        </div>
      )}
    </header>
  );
}

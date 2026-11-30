import React from "react";
import { Volume2, RotateCcw, Wifi, WifiOff, Bus, Train } from "lucide-react";
import { SUPPORTED_LANGUAGES, APP_STATES } from "../types/states";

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
  return (
    <header className="header-bar">
      <div className="header-top">
        <div className="brand" onClick={onResetApp} title="Namma Voice Ticket">
          <div className="transit-badges">
            <span className="badge metro-badge" title="Namma Metro"><Train size={16} /> Metro</span>
            <span className="badge bus-badge" title="BMTC"><Bus size={16} /> BMTC</span>
          </div>
          <h1 className="app-title">
            ನಮ್ಮ Voice Ticket
            <span className="subtitle">Bangalore Transit</span>
          </h1>
        </div>

        <div className="header-actions">
          {/* Offline / Online network simulator */}
          <button
            className={`icon-btn network-btn ${isOffline ? "offline" : "online"}`}
            onClick={onToggleOffline}
            title={isOffline ? "Offline Mode Active (Cached)" : "Online Mode"}
            aria-label="Network Status"
          >
            {isOffline ? <WifiOff size={20} color="#E53935" /> : <Wifi size={20} color="#2E7D32" />}
          </button>

          {/* Repeat / Replay Audio Button */}
          <button
            className="icon-btn repeat-btn pulse-glow"
            onClick={onReplayAudio}
            title="Repeat / ಮತ್ತೆ ಹೇಳಿ"
            aria-label="Repeat Audio Instruction"
          >
            <Volume2 size={24} />
            <span className="repeat-text">ಮತ್ತೆ ಹೇಳಿ</span>
          </button>

          {/* Reset / Start Over Button */}
          {currentState !== APP_STATES.IDLE_LISTEN && (
            <button
              className="icon-btn reset-btn"
              onClick={onResetApp}
              title="Start Over"
              aria-label="Start Over"
            >
              <RotateCcw size={22} />
            </button>
          )}
        </div>
      </div>

      {/* Language Quick Switcher */}
      <div className="language-strip">
        <span className="lang-label">ಭಾಷೆ / Language:</span>
        <div className="lang-pills">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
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
        <div className="audio-banner">
          <Volume2 size={18} className="speaking-icon" />
          <span className="audio-text">"{lastAudioPrompt}"</span>
        </div>
      )}
    </header>
  );
}

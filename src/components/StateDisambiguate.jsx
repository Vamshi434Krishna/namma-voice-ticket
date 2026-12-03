import React from "react";
import { AlertCircle, Ear, Volume2, MapPin, Mic, X } from "lucide-react";

export default function StateDisambiguate({
  disambiguationData,
  isNoisyScenario,
  onSelectOption,
  onRetrySpeech,
  onCancel
}) {
  if (isNoisyScenario) {
    return (
      <div className="state-screen disambiguate-screen noisy-fallback">
        <div className="noisy-alert-card">
          <div className="noisy-icon-wrapper">
            <Ear size={52} color="#D97706" className="ear-icon-anim" />
          </div>
          <h2 className="noisy-title">ತುಂಬಾ ಶಬ್ದವಿದೆ / High Noise Detected</h2>
          <p className="noisy-message">
            "It is a bit noisy here. Please bring the phone closer to your mouth and say your destination again."
          </p>
          <p className="noisy-kannada-message">
            ಇಲ್ಲಿ ಹೆಚ್ಚು ಶಬ್ದವಿದೆ. ದಯವಿಟ್ಟು ಫೋನ್ ಅನ್ನು ನಿಮ್ಮ ಬಾಯಿಯ ಹತ್ತಿರ ಇರಿಸಿ ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.
          </p>
        </div>

        <button type="button" className="massive-btn btn-retry-speak" onClick={onRetrySpeech}>
          <div className="btn-icon-circle green-circle">
            <Mic size={28} color="#FFFFFF" />
          </div>
          <div className="btn-text-content">
            <strong className="btn-primary-title">Try Again / ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ</strong>
            <span className="btn-sub-title">Bring phone closer and speak</span>
          </div>
        </button>

        <button type="button" className="cancel-text-btn" onClick={onCancel}>
          <X size={16} />
          <span>Back to Quick Stops / ರದ್ದುಮಾಡಿ</span>
        </button>
      </div>
    );
  }

  const { title, kannadaTitle, options, audioPrompt } = disambiguationData || {};

  return (
    <div className="state-screen disambiguate-screen">
      <div className="screen-heading disambiguate-heading">
        <AlertCircle size={30} color="#D97706" />
        <h2>{kannadaTitle || "ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ"}</h2>
        <p className="sub-heading">{title || "Select Destination Hub"}</p>
      </div>

      <div className="audio-prompt-pill">
        <Volume2 size={18} className="speaking-icon" />
        <span>"{audioPrompt || "Did you mean Phase 1 or Phase 2?"}"</span>
      </div>

      {/* Maximum 2 large visual cards as required by specification */}
      <div className="disambiguate-cards-grid">
        {options && options.map((opt, index) => (
          <button
            type="button"
            key={opt.id}
            className="disambiguate-card"
            onClick={() => onSelectOption(opt)}
            aria-label={`Option ${index + 1}: ${opt.name}`}
          >
            <div className="card-badge-number">{index + 1}</div>
            <div className="card-content">
              <div className="card-header-row">
                <MapPin size={20} color="#0288D1" />
                <strong className="card-title">{opt.name}</strong>
              </div>
              <p className="card-landmark">{opt.landmark}</p>
              <span className="tap-hint">Tap here or say "{index + 1}"</span>
            </div>
          </button>
        ))}
      </div>

      <button type="button" className="cancel-text-btn" onClick={onCancel}>
        <X size={16} />
        <span>Go Back / ರದ್ದುಮಾಡಿ</span>
      </button>
    </div>
  );
}

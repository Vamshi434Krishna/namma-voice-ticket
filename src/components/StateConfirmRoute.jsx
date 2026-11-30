import React from "react";
import { Check, X, Train, Bus, Clock, MapPin, ArrowRight, RefreshCw, Volume2 } from "lucide-react";

export default function StateConfirmRoute({
  routeData,
  ticketCount = 1,
  onConfirm,
  onChangeMode,
  onCancel,
  isListening,
  interimText
}) {
  const { origin, dest, mode, modeTitle, lineOrBusNumber, routeColor, fare, durationMin, alternateMode } = routeData;
  const totalFare = fare * ticketCount;

  return (
    <div className="state-screen confirm-route-screen">
      <div className="screen-heading">
        <h2>ದೃಢೀಕರಣ / Confirm Route</h2>
        <p className="sub-heading">Say "Yes" to pay or "Change" for bus</p>
      </div>

      {/* Visual Journey Card */}
      <div className="journey-card" style={{ borderColor: routeColor }}>
        <div className="journey-endpoints">
          <div className="point origin-point">
            <span className="point-dot green-dot"></span>
            <div>
              <span className="point-label">From / ಹೊರಡುವ ಸ್ಥಳ</span>
              <strong className="point-title">{origin.name}</strong>
              <span className="kannada-subtitle">{origin.kannadaName}</span>
            </div>
          </div>

          <div className="journey-connector">
            <ArrowRight size={20} color="#555" />
          </div>

          <div className="point dest-point">
            <span className="point-dot red-dot"></span>
            <div>
              <span className="point-label">To / ತಲುಪುವ ಸ್ಥಳ</span>
              <strong className="point-title">{dest.name}</strong>
              <span className="kannada-subtitle">{dest.kannadaName}</span>
            </div>
          </div>
        </div>

        {/* Mode & Route details */}
        <div className="transit-info-badge" style={{ backgroundColor: `${routeColor}15`, color: routeColor }}>
          {mode === "METRO" ? <Train size={28} /> : <Bus size={28} />}
          <div>
            <div className="transit-mode-name">{modeTitle}</div>
            <strong className="transit-line-number">{lineOrBusNumber}</strong>
          </div>
        </div>

        <div className="journey-meta-row">
          <div className="meta-item">
            <Clock size={18} />
            <span>~{durationMin} mins journey</span>
          </div>
          <div className="meta-item">
            <span className="passenger-badge">{ticketCount} {ticketCount > 1 ? "Passengers" : "Adult"}</span>
          </div>
        </div>
      </div>

      {/* Massive Bold 36pt Fare Card */}
      <div className="fare-hero-card">
        <span className="fare-label">ಒಟ್ಟು ಶುಲ್ಕ / Total Fare</span>
        <div className="fare-amount-display">
          <span className="rupee-symbol">₹</span>
          <span className="fare-big-number">{totalFare}</span>
        </div>
        {ticketCount > 1 && (
          <span className="fare-breakdown">₹{fare} × {ticketCount} tickets</span>
        )}
      </div>

      {/* Live Voice Indicator for Yes/Change response */}
      {isListening && (
        <div className="confirm-voice-listening">
          <Volume2 size={20} className="pulse-speak" />
          <span>Listening... Say <strong>"Yes" / "ಹೌದು"</strong> or <strong>"Change" / "ಬದಲಿಸಿ"</strong></span>
        </div>
      )}

      {/* Two Massive Action Buttons: Green Checkmark & Red Cross */}
      <div className="action-buttons-grid">
        <button
          className="massive-btn btn-confirm-yes"
          onClick={onConfirm}
          aria-label="Confirm and Pay"
        >
          <div className="btn-icon-circle green-circle">
            <Check size={48} strokeWidth={3.5} color="#FFFFFF" />
          </div>
          <div className="btn-text-content">
            <strong className="btn-primary-title">Yes / ಹೌದು</strong>
            <span className="btn-sub-title">Pay ₹{totalFare} via UPI</span>
          </div>
        </button>

        <button
          className="massive-btn btn-confirm-change"
          onClick={onChangeMode}
          aria-label={`Switch to ${alternateMode}`}
        >
          <div className="btn-icon-circle orange-circle">
            <RefreshCw size={36} strokeWidth={2.5} color="#FFFFFF" />
          </div>
          <div className="btn-text-content">
            <strong className="btn-primary-title">Change / ಬದಲಿಸಿ</strong>
            <span className="btn-sub-title">Switch to {alternateMode === "BUS" ? "BMTC Bus" : "Metro"}</span>
          </div>
        </button>
      </div>

      <button className="cancel-text-btn" onClick={onCancel}>
        <X size={18} />
        <span>Cancel & Start Over</span>
      </button>
    </div>
  );
}

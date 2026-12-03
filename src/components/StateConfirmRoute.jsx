import React from "react";
import { Check, X, Train, Bus, Clock, ArrowRight, RefreshCw, Volume2, Minus, Plus } from "lucide-react";

export default function StateConfirmRoute({
  routeData,
  ticketCount = 1,
  onChangeTicketCount,
  onConfirm,
  onChangeMode,
  onCancel,
  isListening,
  interimText
}) {
  const {
    origin,
    dest,
    mode,
    modeTitle,
    lineOrBusNumber,
    routeColor,
    fare,
    durationMin,
    distKm,
    alternateLabel
  } = routeData;

  const totalFare = fare * ticketCount;
  const isMetro = mode === "METRO";

  return (
    <div className="state-screen confirm-route-screen">
      <div className="screen-heading">
        <h2>ದೃಢೀಕರಣ / Confirm Route</h2>
        <p className="sub-heading">Say "Yes" to pay or "Change" to switch mode</p>
      </div>

      {/* Visual Journey Card */}
      <div className="journey-card" style={{ borderColor: routeColor }}>
        <div className="journey-endpoints">
          <div className="point origin-point">
            <span className="point-dot green-dot"></span>
            <div className="point-text">
              <span className="point-label">From / ಹೊರಡುವ ಸ್ಥಳ</span>
              <strong className="point-title">{origin.name}</strong>
              <span className="kannada-subtitle">{origin.kannadaName}</span>
            </div>
          </div>

          <div className="journey-connector">
            <ArrowRight size={20} color="#64748B" />
          </div>

          <div className="point dest-point">
            <span className="point-dot red-dot"></span>
            <div className="point-text">
              <span className="point-label">To / ತಲುಪುವ ಸ್ಥಳ</span>
              <strong className="point-title">{dest.name}</strong>
              <span className="kannada-subtitle">{dest.kannadaName}</span>
            </div>
          </div>
        </div>

        {/* Mode & Route details */}
        <div className="transit-info-badge" style={{ backgroundColor: `${routeColor}14`, color: routeColor }}>
          <div className="transit-icon-pill" style={{ backgroundColor: routeColor }}>
            {isMetro ? <Train size={24} color="#FFFFFF" /> : <Bus size={24} color="#FFFFFF" />}
          </div>
          <div className="transit-badge-text">
            <div className="transit-mode-name">{modeTitle}</div>
            <strong className="transit-line-number">{lineOrBusNumber}</strong>
          </div>
        </div>

        <div className="journey-meta-row">
          <div className="meta-item">
            <Clock size={16} />
            <span>~{durationMin} mins · {distKm} km</span>
          </div>

          {/* Interactive Passenger Stepper */}
          <div className="pax-stepper" aria-label="Passenger count">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangeTicketCount(Math.max(1, ticketCount - 1))}
              disabled={ticketCount <= 1}
              aria-label="Decrease passengers"
            >
              <Minus size={16} />
            </button>
            <span className="passenger-badge">
              {ticketCount} {ticketCount > 1 ? "Tickets" : "Adult"}
            </span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangeTicketCount(Math.min(6, ticketCount + 1))}
              disabled={ticketCount >= 6}
              aria-label="Increase passengers"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Massive Bold 36pt+ Fare Card */}
      <div className="fare-hero-card">
        <span className="fare-label">ಒಟ್ಟು ಶುಲ್ಕ / Total Fare</span>
        <div className="fare-amount-display">
          <span className="rupee-symbol">₹</span>
          <span className="fare-big-number">{totalFare}</span>
        </div>
        {ticketCount > 1 && (
          <span className="fare-breakdown">₹{fare} × {ticketCount} passengers</span>
        )}
      </div>

      {/* Live Voice Indicator for Yes/Change response */}
      {isListening && (
        <div className="confirm-voice-listening">
          <Volume2 size={18} className="speaking-icon" />
          <span>
            {interimText
              ? `"${interimText}"`
              : <>Listening... Say <strong>"Yes" / "ಹೌದು"</strong> or <strong>"Change" / "ಬದಲಿಸಿ"</strong></>}
          </span>
        </div>
      )}

      {/* Two Massive 64px+ Action Buttons */}
      <div className="action-buttons-grid">
        <button
          type="button"
          className="massive-btn btn-confirm-yes"
          onClick={onConfirm}
          aria-label="Confirm and Pay"
        >
          <div className="btn-icon-circle green-circle">
            <Check size={28} strokeWidth={3.5} color="#FFFFFF" />
          </div>
          <div className="btn-text-content">
            <strong className="btn-primary-title">Yes / ಹೌದು</strong>
            <span className="btn-sub-title">Pay ₹{totalFare} via UPI</span>
          </div>
        </button>

        <button
          type="button"
          className="massive-btn btn-confirm-change"
          onClick={onChangeMode}
          aria-label={`Switch to ${alternateLabel}`}
        >
          <div className="btn-icon-circle orange-circle">
            <RefreshCw size={24} strokeWidth={2.5} color="#FFFFFF" />
          </div>
          <div className="btn-text-content">
            <strong className="btn-primary-title">Change / ಬದಲಿಸಿ</strong>
            <span className="btn-sub-title">{alternateLabel}</span>
          </div>
        </button>
      </div>

      <button type="button" className="cancel-text-btn" onClick={onCancel}>
        <X size={16} />
        <span>Cancel & Start Over</span>
      </button>
    </div>
  );
}

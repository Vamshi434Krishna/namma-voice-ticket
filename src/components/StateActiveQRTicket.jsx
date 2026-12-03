import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Train, Bus, ShieldCheck, CheckCircle2, WifiOff, Clock, Sun } from "lucide-react";

const VALIDITY_SECONDS = 15 * 60;

function getRemainingSeconds(timestamp) {
  if (!timestamp) return VALIDITY_SECONDS;
  const elapsed = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
  if (Number.isNaN(elapsed) || elapsed < 0) return VALIDITY_SECONDS;
  return Math.max(0, VALIDITY_SECONDS - elapsed);
}

export default function StateActiveQRTicket({
  ticketData,
  onBookAnother,
  isOffline
}) {
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [timeLeftSec, setTimeLeftSec] = useState(() => getRemainingSeconds(ticketData?.timestamp));

  const {
    ticketId,
    origin,
    dest,
    mode,
    modeTitle,
    lineOrBusNumber,
    routeColor,
    fare,
    ticketCount,
    totalFare,
    timestamp
  } = ticketData;

  // Generate High-Contrast Crisp QR Code
  useEffect(() => {
    const qrPayload = JSON.stringify({
      tId: ticketId,
      org: origin.name,
      dst: dest.name,
      mod: mode,
      pax: ticketCount,
      amt: totalFare,
      ts: timestamp,
      sig: "BMRCL-BMTC-SECURE-TOKEN"
    });

    QRCode.toDataURL(qrPayload, {
      width: 320,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF"
      },
      errorCorrectionLevel: "H"
    })
      .then((url) => setQrCodeUrl(url))
      .catch((err) => console.error("QR Code generation error:", err));
  }, [ticketId, origin, dest, mode, ticketCount, totalFare, timestamp]);

  // Live countdown timer synced to booking timestamp
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSec(getRemainingSeconds(timestamp));
    }, 1000);
    return () => clearInterval(timer);
  }, [timestamp]);

  const minutes = Math.floor(timeLeftSec / 60);
  const seconds = timeLeftSec % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const isExpired = timeLeftSec === 0;

  return (
    <div className="state-screen active-ticket-screen brightness-lock-simulation">
      {/* Simulated 100% Brightness Lock Status Pill */}
      <div className="brightness-lock-strip">
        <Sun size={14} color="#D97706" />
        <span>100% Screen Brightness Locked for Gate Scanner</span>
      </div>

      {/* High-Contrast Color Coded Transit Banner */}
      <div className="ticket-header-banner" style={{ backgroundColor: routeColor }}>
        <div className="banner-left">
          {mode === "METRO" ? <Train size={28} color="#FFFFFF" /> : <Bus size={28} color="#FFFFFF" />}
          <div>
            <span className="banner-service">{modeTitle}</span>
            <strong className="banner-route">{lineOrBusNumber}</strong>
          </div>
        </div>
        <div className="banner-right">
          <span className="live-valid-badge">
            <span className="live-dot" />
            {isExpired ? "EXPIRED" : "LIVE"}
          </span>
        </div>
      </div>

      {/* Extra-Large QR Code Scanning Area (upper half emphasis) */}
      <div className="qr-code-scanner-box">
        <div className="qr-viewport">
          {qrCodeUrl ? (
            <img src={qrCodeUrl} alt="Transit QR Code for Metro/Bus Scanner" className="qr-image" />
          ) : (
            <div className="qr-placeholder">Generating Secure QR...</div>
          )}
          <div className="scan-corner corner-tl"></div>
          <div className="scan-corner corner-tr"></div>
          <div className="scan-corner corner-bl"></div>
          <div className="scan-corner corner-br"></div>
        </div>
        <p className="qr-instruction">
          ಕಂಡಕ್ಟರ್‌ಗೆ ತೋರಿಸಿ ಅಥವಾ ಮೆಟ್ರೋ ಗೇಟ್‌ನಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ<br />
          <strong>Scan at Metro AFC Gate or Show Bus Conductor</strong>
        </p>
      </div>

      {/* Countdown Timer Strip */}
      <div className={`validity-timer-strip ${isExpired ? "expired" : ""}`}>
        <Clock size={18} className="timer-icon" />
        <span>
          {isExpired ? "Ticket Expired / ಅವಧಿ ಮುಗಿದಿದೆ" : <>ಮಾನ್ಯತೆ / Valid for: <strong>{formattedTime}</strong></>}
        </span>
      </div>

      {/* Offline Metro Station Notice */}
      {isOffline && (
        <div className="offline-ready-strip">
          <WifiOff size={15} color="#166534" />
          <span>Offline Mode Active · Cached QR works at underground Metro gates</span>
        </div>
      )}

      {/* Passenger Details & Journey Summary */}
      <div className="ticket-details-card">
        <div className="ticket-row primary-row">
          <div>
            <span className="detail-label">ಪ್ರಯಾಣಿಕರು / Passengers</span>
            <strong className="detail-value">{ticketCount} {ticketCount > 1 ? "ADULTS" : "ADULT"} ({ticketCount} ಪ್ರಯಾಣಿಕ)</strong>
          </div>
          <div className="amount-col">
            <span className="detail-label">ಒಟ್ಟು ಶುಲ್ಕ / Paid</span>
            <strong className="detail-amount">₹{totalFare}</strong>
            {ticketCount > 1 && <span className="fare-unit-note">(₹{fare} each)</span>}
          </div>
        </div>

        <div className="route-endpoints-row">
          <div className="endpoint-col">
            <span className="point-sub">ಹೊರಡುವ ಸ್ಥಳ / From</span>
            <strong>{origin.name}</strong>
            <span className="kannada-sub">{origin.kannadaName}</span>
          </div>
          <div className="endpoint-arrow">➔</div>
          <div className="endpoint-col endpoint-right">
            <span className="point-sub">ತಲುಪುವ ಸ್ಥಳ / To</span>
            <strong>{dest.name}</strong>
            <span className="kannada-sub">{dest.kannadaName}</span>
          </div>
        </div>

        <div className="ticket-meta-footer">
          <span>ID: <strong>{ticketId}</strong></span>
          <span className="offline-badge-tag">
            <ShieldCheck size={13} color="#166534" />
            Cached Offline
          </span>
        </div>
      </div>

      {/* Action to Book Another Ticket */}
      <button type="button" className="massive-btn btn-book-another" onClick={onBookAnother}>
        <CheckCircle2 size={26} color="#FFFFFF" />
        <div className="btn-text-content">
          <strong className="btn-primary-title">Book Another Ticket</strong>
          <span className="btn-sub-title">ಮತ್ತೊಂದು ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡಿ</span>
        </div>
      </button>
    </div>
  );
}

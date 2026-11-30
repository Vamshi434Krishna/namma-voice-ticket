import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Train, Bus, ShieldCheck, Download, CheckCircle2, WifiOff, Clock } from "lucide-react";

export default function StateActiveQRTicket({
  ticketData,
  onBookAnother,
  isOffline
}) {
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [timeLeftSec, setTimeLeftSec] = useState(15 * 60); // 15-minute validity timer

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

  // Live countdown timer for 15 minutes
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeftSec / 60);
  const seconds = timeLeftSec % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="state-screen active-ticket-screen brightness-lock-simulation">
      {/* High-Contrast Color Coded Transit Banner */}
      <div className="ticket-header-banner" style={{ backgroundColor: routeColor }}>
        <div className="banner-left">
          {mode === "METRO" ? <Train size={32} color="#FFFFFF" /> : <Bus size={32} color="#FFFFFF" />}
          <div>
            <span className="banner-service">{modeTitle}</span>
            <strong className="banner-route">{lineOrBusNumber}</strong>
          </div>
        </div>
        <div className="banner-right">
          <span className="live-valid-badge">● LIVE TICKET</span>
        </div>
      </div>

      {/* Extra-Large QR Code Scanning Area (occupies upper half) */}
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
      <div className="validity-timer-strip">
        <Clock size={20} className="timer-icon" />
        <span>ಮಾನ್ಯತೆ / Valid for: <strong>{formattedTime}</strong></span>
      </div>

      {/* Passenger Details & Journey Summary */}
      <div className="ticket-details-card">
        <div className="ticket-row primary-row">
          <div>
            <span className="detail-label">ಪ್ರಯಾಣಿಕರು / Passengers</span>
            <strong className="detail-value">{ticketCount} ADULT ({ticketCount} ಪ್ರಯಾಣಿಕ)</strong>
          </div>
          <div className="amount-col">
            <span className="detail-label">ಒಟ್ಟು ಶುಲ್ಕ / Paid</span>
            <strong className="detail-amount">₹{totalFare}</strong>
          </div>
        </div>

        <div className="route-endpoints-row">
          <div className="endpoint-col">
            <span className="point-sub">ಹೊರಡುವ ಸ್ಥಳ / From</span>
            <strong>{origin.name}</strong>
            <span className="kannada-sub">{origin.kannadaName}</span>
          </div>
          <div className="endpoint-arrow">➔</div>
          <div className="endpoint-col">
            <span className="point-sub">ತಲುಪುವ ಸ್ಥಳ / To</span>
            <strong>{dest.name}</strong>
            <span className="kannada-sub">{dest.kannadaName}</span>
          </div>
        </div>

        <div className="ticket-meta-footer">
          <span>Ticket ID: <strong>{ticketId}</strong></span>
          <span className="offline-badge-tag">
            <ShieldCheck size={14} color="#2E7D32" />
            Saved Offline (No Internet Needed)
          </span>
        </div>
      </div>

      {/* Action to Book Another Ticket */}
      <div className="ticket-action-buttons">
        <button className="massive-btn btn-book-another" onClick={onBookAnother}>
          <CheckCircle2 size={32} color="#FFFFFF" />
          <div className="btn-text-content">
            <strong className="btn-primary-title">Book Another Ticket</strong>
            <span className="btn-sub-title">ಮತ್ತೊಂದು ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡಿ</span>
          </div>
        </button>
      </div>
    </div>
  );
}

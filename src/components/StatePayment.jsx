import React, { useState, useRef, useEffect } from "react";
import { Wallet, ShieldCheck, ArrowRight, Loader2, X } from "lucide-react";

export default function StatePayment({
  totalFare,
  routeData,
  ticketCount,
  onPaymentSuccess,
  onCancel
}) {
  const [processingApp, setProcessingApp] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePay = (appName) => {
    setProcessingApp(appName);
    timerRef.current = setTimeout(() => {
      onPaymentSuccess({
        method: appName,
        transactionId: "UPI" + Math.floor(100000000000 + Math.random() * 900000000000),
        timestamp: new Date().toISOString()
      });
    }, 900);
  };

  return (
    <div className="state-screen payment-screen">
      <div className="screen-heading">
        <h2>ಪಾವತಿ / 1-Tap UPI Pay</h2>
        <p className="sub-heading">Zero passwords or CVVs · Instant Transit Ticket</p>
      </div>

      {/* Fare Summary Box */}
      <div className="payment-summary-box">
        <div className="summary-row">
          <span>Amount to Pay / ಪಾವತಿ ಮೊತ್ತ</span>
          <strong className="summary-fare">₹{totalFare}</strong>
        </div>
        <div className="summary-meta">
          <span>{routeData.origin.name} → {routeData.dest.name}</span>
          <span>{ticketCount} {ticketCount > 1 ? "Tickets" : "Ticket"} · {routeData.modeTitle}</span>
        </div>
      </div>

      {/* 1-Tap Payment App Triggers */}
      <div className="payment-options-list">
        <button
          type="button"
          className={`payment-option-btn ${processingApp === "Google Pay" ? "loading" : ""}`}
          onClick={() => handlePay("Google Pay")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon gpay-icon">G</div>
          <div className="pay-app-info">
            <strong>Google Pay</strong>
            <span>1-Tap Instant UPI</span>
          </div>
          {processingApp === "Google Pay" ? <Loader2 className="spinner" size={22} /> : <ArrowRight size={22} className="pay-arrow" />}
        </button>

        <button
          type="button"
          className={`payment-option-btn ${processingApp === "PhonePe" ? "loading" : ""}`}
          onClick={() => handlePay("PhonePe")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon phonepe-icon">पे</div>
          <div className="pay-app-info">
            <strong>PhonePe</strong>
            <span>Direct UPI Pay</span>
          </div>
          {processingApp === "PhonePe" ? <Loader2 className="spinner" size={22} /> : <ArrowRight size={22} className="pay-arrow" />}
        </button>

        <button
          type="button"
          className={`payment-option-btn ${processingApp === "BHIM UPI" ? "loading" : ""}`}
          onClick={() => handlePay("BHIM UPI")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon bhim-icon">UPI</div>
          <div className="pay-app-info">
            <strong>BHIM / Any UPI</strong>
            <span>Direct Bank Intent</span>
          </div>
          {processingApp === "BHIM UPI" ? <Loader2 className="spinner" size={22} /> : <ArrowRight size={22} className="pay-arrow" />}
        </button>

        <button
          type="button"
          className={`payment-option-btn ${processingApp === "Transit Wallet" ? "loading" : ""}`}
          onClick={() => handlePay("Transit Wallet")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon wallet-icon"><Wallet size={20} /></div>
          <div className="pay-app-info">
            <strong>Namma Transit Wallet</strong>
            <span>Balance: ₹350 · Instant deduction</span>
          </div>
          {processingApp === "Transit Wallet" ? <Loader2 className="spinner" size={22} /> : <ArrowRight size={22} className="pay-arrow" />}
        </button>
      </div>

      <div className="secure-badge">
        <ShieldCheck size={16} color="#15803D" />
        <span>Secured by NPCI UPI Transit Framework &amp; BMRCL / BMTC</span>
      </div>

      <button type="button" className="cancel-text-btn" onClick={onCancel} disabled={processingApp !== null}>
        <X size={16} />
        <span>Cancel Payment / ರದ್ದುಮಾಡಿ</span>
      </button>
    </div>
  );
}

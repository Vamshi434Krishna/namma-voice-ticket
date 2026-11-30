import React, { useState, useEffect } from "react";
import { CreditCard, Wallet, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

export default function StatePayment({
  totalFare,
  routeData,
  ticketCount,
  onPaymentSuccess,
  onCancel
}) {
  const [processingApp, setProcessingApp] = useState(null);

  const handlePay = (appName) => {
    setProcessingApp(appName);
    // Simulate 1-tap seamless UPI verification
    setTimeout(() => {
      onPaymentSuccess({
        method: appName,
        transactionId: "UPI" + Math.floor(100000000000 + Math.random() * 900000000000),
        timestamp: new Date().toISOString()
      });
    }, 1200);
  };

  return (
    <div className="state-screen payment-screen">
      <div className="screen-heading">
        <h2>ಪಾವತಿ / 1-Tap UPI Payment</h2>
        <p className="sub-heading">No passwords or CVVs. 1-Tap Secure Transit Pay</p>
      </div>

      {/* Fare Summary Box */}
      <div className="payment-summary-box">
        <div className="summary-row">
          <span>Amount to Pay / ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ:</span>
          <strong className="summary-fare">₹{totalFare}</strong>
        </div>
        <div className="summary-meta">
          <span>{routeData.origin.name} → {routeData.dest.name}</span>
          <span>({ticketCount} {ticketCount > 1 ? "Tickets" : "Ticket"})</span>
        </div>
      </div>

      {/* 1-Tap Payment App Triggers */}
      <div className="payment-options-list">
        <button
          className={`payment-option-btn gpay-btn ${processingApp === "Google Pay" ? "loading" : ""}`}
          onClick={() => handlePay("Google Pay")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon gpay-icon">G</div>
          <div className="pay-app-info">
            <strong>Google Pay</strong>
            <span>1-Tap Instant UPI</span>
          </div>
          {processingApp === "Google Pay" ? <Loader2 className="spinner" size={24} /> : <ArrowRight size={24} />}
        </button>

        <button
          className={`payment-option-btn phonepe-btn ${processingApp === "PhonePe" ? "loading" : ""}`}
          onClick={() => handlePay("PhonePe")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon phonepe-icon">पे</div>
          <div className="pay-app-info">
            <strong>PhonePe</strong>
            <span>Direct UPI Pay</span>
          </div>
          {processingApp === "PhonePe" ? <Loader2 className="spinner" size={24} /> : <ArrowRight size={24} />}
        </button>

        <button
          className={`payment-option-btn bhim-btn ${processingApp === "BHIM UPI" ? "loading" : ""}`}
          onClick={() => handlePay("BHIM UPI")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon bhim-icon">UPI</div>
          <div className="pay-app-info">
            <strong>BHIM / Any UPI</strong>
            <span>Direct Bank Intent</span>
          </div>
          {processingApp === "BHIM UPI" ? <Loader2 className="spinner" size={24} /> : <ArrowRight size={24} />}
        </button>

        <button
          className={`payment-option-btn wallet-btn ${processingApp === "Transit Wallet" ? "loading" : ""}`}
          onClick={() => handlePay("Transit Wallet")}
          disabled={processingApp !== null}
        >
          <div className="pay-app-icon wallet-icon"><Wallet size={24} /></div>
          <div className="pay-app-info">
            <strong>Namma Transit Wallet</strong>
            <span>Balance: ₹350 (Instant deduction)</span>
          </div>
          {processingApp === "Transit Wallet" ? <Loader2 className="spinner" size={24} /> : <ArrowRight size={24} />}
        </button>
      </div>

      <div className="secure-badge">
        <ShieldCheck size={18} color="#2E7D32" />
        <span>Protected by NPCI UPI Transit Framework & BMTC/BMRCL</span>
      </div>

      <button className="cancel-text-btn" onClick={onCancel} disabled={processingApp !== null}>
        Cancel Payment / ರದ್ದುಮಾಡಿ
      </button>
    </div>
  );
}

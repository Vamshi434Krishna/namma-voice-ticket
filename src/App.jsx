import React, { useState, useEffect, useCallback } from "react";
import HeaderBar from "./components/HeaderBar";
import StateIdleListen from "./components/StateIdleListen";
import StateConfirmRoute from "./components/StateConfirmRoute";
import StateDisambiguate from "./components/StateDisambiguate";
import StatePayment from "./components/StatePayment";
import StateActiveQRTicket from "./components/StateActiveQRTicket";

import { APP_STATES, SUPPORTED_LANGUAGES } from "./types/states";
import { BANGALORE_HUBS, calculateRoute } from "./data/transitData";
import { parseSpokenQuery } from "./utils/nlpParser";
import { voiceController } from "./utils/speechEngine";

export default function App() {
  const [currentState, setCurrentState] = useState(APP_STATES.IDLE_LISTEN);
  const [selectedLang, setSelectedLang] = useState(SUPPORTED_LANGUAGES[0]); // Kannada default
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [lastAudioPrompt, setLastAudioPrompt] = useState("");
  const [isOffline, setIsOffline] = useState(false);

  // Transit Data States
  const [gpsLocation, setGpsLocation] = useState(BANGALORE_HUBS[1]); // Default Indiranagar
  const [detectedOrigin, setDetectedOrigin] = useState(null);
  const [detectedDest, setDetectedDest] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [routeData, setRouteData] = useState(null);
  const [disambiguationData, setDisambiguationData] = useState(null);
  const [isNoisyScenario, setIsNoisyScenario] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);

  // Play audio prompt and update banner
  const triggerAudioPrompt = useCallback((text, langCode = null) => {
    setLastAudioPrompt(text);
    const targetLang = langCode || selectedLang.code;
    voiceController.speak(text, targetLang);
  }, [selectedLang]);

  // Initial welcome greeting on launch
  useEffect(() => {
    // Check if there is an offline cached active ticket
    const cachedTicket = localStorage.getItem("namma_active_ticket");
    if (cachedTicket) {
      try {
        const parsed = JSON.parse(cachedTicket);
        // Check if ticket is still within 30 minutes
        const ageSec = (Date.now() - new Date(parsed.timestamp).getTime()) / 1000;
        if (ageSec < 1800) {
          setActiveTicket(parsed);
          setCurrentState(APP_STATES.ACTIVE_QR_TICKET);
          return;
        }
      } catch (e) {
        console.warn("Cached ticket parse warning", e);
      }
    }

    // Step 1 Welcome Audio Prompt
    const welcomeTimer = setTimeout(() => {
      triggerAudioPrompt(selectedLang.defaultGreeting, selectedLang.code);
    }, 600);

    return () => clearTimeout(welcomeTimer);
  }, []);

  // Handle Speech Result Processing
  const processSpokenInput = useCallback((spokenText) => {
    setIsListening(false);
    setInterimText("");

    // Test Edge Case: Noise Simulation
    if (spokenText === "SIMULATE_NOISE_EDGE_CASE") {
      voiceController.vibrate([150, 80, 150]);
      setIsNoisyScenario(true);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(
        "It is a bit noisy here. Please bring the phone closer to your mouth and say your destination again.",
        "en-IN"
      );
      return;
    }

    // Natural Language Parsing
    const parsed = parseSpokenQuery(spokenText, gpsLocation.id);

    if (!parsed.success) {
      // Misheard or low confidence input
      voiceController.vibrate([100]);
      setIsNoisyScenario(true);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(
        "Could not hear clearly. Please bring phone closer and say your destination again.",
        selectedLang.code
      );
      return;
    }

    // Adapt language if detected from code-mixing
    if (parsed.detectedLang) {
      const matchLang = SUPPORTED_LANGUAGES.find(l => l.code === parsed.detectedLang.code);
      if (matchLang && matchLang.code !== selectedLang.code) {
        setSelectedLang(matchLang);
      }
    }

    const { originHub, destHub, ticketCount: count, preferredMode, ambiguityDetected } = parsed;
    setDetectedOrigin(originHub);
    setDetectedDest(destHub);
    setTicketCount(count || 1);

    // Edge Case: Ambiguous Destination (e.g., E-City Phase 1 vs Phase 2)
    if (ambiguityDetected) {
      setDisambiguationData(ambiguityDetected);
      setIsNoisyScenario(false);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(ambiguityDetected.audioPrompt, "en-IN");
      return;
    }

    // Calculate route and proceed to Step 3: CONFIRM_ROUTE
    const route = calculateRoute(originHub.id, destHub.id, preferredMode);
    setRouteData(route);
    setCurrentState(APP_STATES.CONFIRM_ROUTE);

    const totalFare = route.fare * (count || 1);
    const modeDesc = route.mode === "METRO" ? `Metro ${route.lineOrBusNumber.split("(")[0]}` : `Bus ${route.lineOrBusNumber.split("(")[0]}`;
    
    // Audio confirmation prompt
    const confirmPrompt = `From ${originHub.name} to ${destHub.name} by ${modeDesc}. Ticket price is ${totalFare} rupees. Say 'Yes' to pay, or 'Change' for bus.`;
    triggerAudioPrompt(confirmPrompt, "en-IN");
  }, [gpsLocation, selectedLang, triggerAudioPrompt]);

  // Voice Recognition Controls
  const handleStartListening = () => {
    setIsListening(true);
    setInterimText("");
    voiceController.cancelSpeech();

    const started = voiceController.startListening(
      selectedLang.code,
      (result) => {
        setInterimText(result.text);
        if (result.isFinal) {
          processSpokenInput(result.text);
        }
      },
      (error) => {
        console.warn("Speech recognition error:", error);
        setIsListening(false);
      },
      (listeningState) => {
        setIsListening(listeningState);
      }
    );

    if (!started) {
      // If browser doesn't have mic permission or doesn't support WebSpeech,
      // allow fallback simulated input
      console.log("Web Speech API not actively permitted; use sample test triggers below");
    }
  };

  const handleStopListening = () => {
    voiceController.stopListening();
    setIsListening(false);
    if (interimText) {
      processSpokenInput(interimText);
    }
  };

  // Replay Last Spoken Instruction
  const handleReplayAudio = () => {
    voiceController.vibrate([40]);
    if (lastAudioPrompt) {
      triggerAudioPrompt(lastAudioPrompt, selectedLang.code);
    } else {
      triggerAudioPrompt(selectedLang.defaultGreeting, selectedLang.code);
    }
  };

  // Reset Application to Initial Step 1
  const handleResetApp = () => {
    voiceController.cancelSpeech();
    voiceController.vibrate([60]);
    setCurrentState(APP_STATES.IDLE_LISTEN);
    setDetectedOrigin(null);
    setDetectedDest(null);
    setRouteData(null);
    setDisambiguationData(null);
    setIsNoisyScenario(false);
    setInterimText("");
    triggerAudioPrompt(selectedLang.defaultGreeting, selectedLang.code);
  };

  // Handle Ambiguity Selection
  const handleSelectAmbiguityOption = (option) => {
    voiceController.vibrate([60]);
    const origin = detectedOrigin || gpsLocation;
    const dest = {
      ...detectedDest,
      name: option.name,
      landmarks: option.landmark
    };

    const route = calculateRoute(origin.id, dest.id || "electronic_city");
    setRouteData(route);
    setCurrentState(APP_STATES.CONFIRM_ROUTE);

    const totalFare = route.fare * ticketCount;
    const confirmPrompt = `To ${option.name}. Fare is ${totalFare} rupees. Say Yes to pay or Change for bus.`;
    triggerAudioPrompt(confirmPrompt, "en-IN");
  };

  // Step 3 Actions: Confirm or Change Mode
  const handleConfirmRoute = () => {
    voiceController.vibrate([80]);
    setCurrentState(APP_STATES.PAYMENT_GATEWAY);
    const totalFare = routeData.fare * ticketCount;
    const payPrompt = `Opening UPI to pay ${totalFare} rupees. Please enter your PIN on the next screen.`;
    triggerAudioPrompt(payPrompt, "en-IN");
  };

  const handleChangeMode = () => {
    voiceController.vibrate([50]);
    if (!routeData) return;
    const newRoute = calculateRoute(routeData.origin.id, routeData.dest.id, routeData.alternateMode);
    setRouteData(newRoute);
    const totalFare = newRoute.fare * ticketCount;
    const switchPrompt = `Switched to ${newRoute.mode === "METRO" ? "Namma Metro" : "BMTC Bus"}. Fare is ${totalFare} rupees. Say Yes to pay.`;
    triggerAudioPrompt(switchPrompt, "en-IN");
  };

  // Step 4 Payment Success -> Step 5 ACTIVE_QR_TICKET
  const handlePaymentSuccess = (paymentDetails) => {
    voiceController.vibrate([100, 50, 100]);
    const totalFare = routeData.fare * ticketCount;
    
    const newTicket = {
      ticketId: "NTV-" + Math.floor(100000 + Math.random() * 900000),
      origin: routeData.origin,
      dest: routeData.dest,
      mode: routeData.mode,
      modeTitle: routeData.modeTitle,
      lineOrBusNumber: routeData.lineOrBusNumber,
      routeColor: routeData.routeColor,
      fare: routeData.fare,
      ticketCount: ticketCount,
      totalFare: totalFare,
      paymentDetails: paymentDetails,
      timestamp: new Date().toISOString()
    };

    // Cache locally offline immediately
    localStorage.setItem("namma_active_ticket", JSON.stringify(newTicket));
    setActiveTicket(newTicket);
    setCurrentState(APP_STATES.ACTIVE_QR_TICKET);

    triggerAudioPrompt(
      "Ticket booked! Show this QR code to the bus conductor or scan it at the metro gate.",
      "en-IN"
    );
  };

  return (
    <div className={`app-shell ${isOffline ? "app-offline" : ""}`}>
      {/* Mobile Frame Container (Constrained 390x844px) */}
      <main className="mobile-viewport">
        {/* Persistent Top Header */}
        <HeaderBar
          currentState={currentState}
          selectedLang={selectedLang}
          onSelectLang={(lang) => {
            setSelectedLang(lang);
            triggerAudioPrompt(`Language changed to ${lang.name}. ${lang.defaultGreeting}`, lang.code);
          }}
          onReplayAudio={handleReplayAudio}
          onResetApp={handleResetApp}
          isOffline={isOffline}
          onToggleOffline={() => setIsOffline(!isOffline)}
          lastAudioPrompt={lastAudioPrompt}
        />

        {/* State Machine Views */}
        <div className="state-content-body">
          {currentState === APP_STATES.IDLE_LISTEN && (
            <StateIdleListen
              isListening={isListening}
              interimText={interimText}
              onStartListening={handleStartListening}
              onStopListening={handleStopListening}
              onSimulateSpeech={processSpokenInput}
              detectedOrigin={detectedOrigin}
              detectedDest={detectedDest}
              gpsLocationName={gpsLocation.name}
              selectedLang={selectedLang}
            />
          )}

          {currentState === APP_STATES.CONFIRM_ROUTE && routeData && (
            <StateConfirmRoute
              routeData={routeData}
              ticketCount={ticketCount}
              onConfirm={handleConfirmRoute}
              onChangeMode={handleChangeMode}
              onCancel={handleResetApp}
              isListening={isListening}
              interimText={interimText}
            />
          )}

          {currentState === APP_STATES.DISAMBIGUATE_FALLBACK && (
            <StateDisambiguate
              disambiguationData={disambiguationData}
              isNoisyScenario={isNoisyScenario}
              onSelectOption={handleSelectAmbiguityOption}
              onRetrySpeech={handleStartListening}
              onCancel={handleResetApp}
            />
          )}

          {currentState === APP_STATES.PAYMENT_GATEWAY && routeData && (
            <StatePayment
              totalFare={routeData.fare * ticketCount}
              routeData={routeData}
              ticketCount={ticketCount}
              onPaymentSuccess={handlePaymentSuccess}
              onCancel={() => setCurrentState(APP_STATES.CONFIRM_ROUTE)}
            />
          )}

          {currentState === APP_STATES.ACTIVE_QR_TICKET && activeTicket && (
            <StateActiveQRTicket
              ticketData={activeTicket}
              onBookAnother={handleResetApp}
              isOffline={isOffline}
            />
          )}
        </div>
      </main>
    </div>
  );
}

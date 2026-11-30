import React, { useState, useEffect, useCallback, useRef } from "react";
import HeaderBar from "./components/HeaderBar";
import StateIdleListen from "./components/StateIdleListen";
import StateConfirmRoute from "./components/StateConfirmRoute";
import StateDisambiguate from "./components/StateDisambiguate";
import StatePayment from "./components/StatePayment";
import StateActiveQRTicket from "./components/StateActiveQRTicket";

import { APP_STATES, SUPPORTED_LANGUAGES } from "./types/states";
import { BANGALORE_HUBS, calculateRoute } from "./data/transitData";
import { parseSpokenQuery, detectVoiceCommand, matchHub } from "./utils/nlpParser";
import { voiceController } from "./utils/speechEngine";

export default function App() {
  const [currentState, setCurrentState] = useState(APP_STATES.IDLE_LISTEN);
  const [selectedLang, setSelectedLang] = useState(SUPPORTED_LANGUAGES[0]); // Kannada default
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [lastAudioPrompt, setLastAudioPrompt] = useState("");
  const [isOffline, setIsOffline] = useState(false);
  const [unrecognizedSpeech, setUnrecognizedSpeech] = useState(null);

  // Transit Data States
  const [gpsLocation, setGpsLocation] = useState(BANGALORE_HUBS[1]); // Indiranagar
  const [detectedOrigin, setDetectedOrigin] = useState(null);
  const [detectedDest, setDetectedDest] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [routeData, setRouteData] = useState(null);
  const [disambiguationData, setDisambiguationData] = useState(null);
  const [isNoisyScenario, setIsNoisyScenario] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);

  // Keep ref to latest state for async speech callbacks
  const currentStateRef = useRef(currentState);
  currentStateRef.current = currentState;

  const routeDataRef = useRef(routeData);
  routeDataRef.current = routeData;

  const disambiguationDataRef = useRef(disambiguationData);
  disambiguationDataRef.current = disambiguationData;

  // Play audio prompt and update banner
  const triggerAudioPrompt = useCallback((text, langCode = null) => {
    setLastAudioPrompt(text);
    const targetLang = langCode || selectedLang.code;
    voiceController.speak(text, targetLang);
  }, [selectedLang]);

  // Initial welcome greeting on launch & offline cache restore
  useEffect(() => {
    const cachedTicket = localStorage.getItem("namma_active_ticket");
    if (cachedTicket) {
      try {
        const parsed = JSON.parse(cachedTicket);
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

    const welcomeTimer = setTimeout(() => {
      triggerAudioPrompt(selectedLang.defaultGreeting, selectedLang.code);
    }, 600);

    return () => clearTimeout(welcomeTimer);
  }, []);

  // Step 3 Actions: Confirm or Change Mode
  const handleConfirmRoute = useCallback(() => {
    voiceController.vibrate([80]);
    setCurrentState(APP_STATES.PAYMENT_GATEWAY);
    const currentRoute = routeDataRef.current;
    if (currentRoute) {
      const totalFare = currentRoute.fare * ticketCount;
      const payPrompt = `Opening UPI to pay ${totalFare} rupees. Please enter your PIN on the next screen.`;
      triggerAudioPrompt(payPrompt, "en-IN");
    }
  }, [ticketCount, triggerAudioPrompt]);

  const handleChangeMode = useCallback(() => {
    voiceController.vibrate([50]);
    const currentRoute = routeDataRef.current;
    if (!currentRoute) return;
    const newRoute = calculateRoute(currentRoute.origin.id, currentRoute.dest.id, currentRoute.alternateMode);
    setRouteData(newRoute);
    const totalFare = newRoute.fare * ticketCount;
    const switchPrompt = `Switched to ${newRoute.mode === "METRO" ? "Namma Metro" : "BMTC Bus"}. Fare is ${totalFare} rupees. Say Yes to pay.`;
    triggerAudioPrompt(switchPrompt, "en-IN");
  }, [ticketCount, triggerAudioPrompt]);

  // Handle Ambiguity Selection
  const handleSelectAmbiguityOption = useCallback((option) => {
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
  }, [detectedOrigin, detectedDest, gpsLocation, ticketCount, triggerAudioPrompt]);

  // Main Speech Result Processor (State-Aware)
  const processSpokenInput = useCallback((spokenText) => {
    setIsListening(false);
    setInterimText("");
    if (!spokenText || !spokenText.trim()) return;

    const trimmedSpeech = spokenText.trim();
    const currState = currentStateRef.current;

    // Check conversational intent (Yes / Change / Options)
    const command = detectVoiceCommand(trimmedSpeech);

    // 1. If currently in CONFIRM_ROUTE state
    if (currState === APP_STATES.CONFIRM_ROUTE) {
      if (command?.type === "CONFIRM_YES") {
        handleConfirmRoute();
        return;
      }
      if (command?.type === "CHANGE_MODE") {
        handleChangeMode();
        return;
      }
    }

    // 2. If currently in DISAMBIGUATE_FALLBACK state
    if (currState === APP_STATES.DISAMBIGUATE_FALLBACK) {
      const disambigData = disambiguationDataRef.current;
      if (command?.type === "SELECT_OPTION_1" && disambigData?.options?.[0]) {
        handleSelectAmbiguityOption(disambigData.options[0]);
        return;
      }
      if (command?.type === "SELECT_OPTION_2" && disambigData?.options?.[1]) {
        handleSelectAmbiguityOption(disambigData.options[1]);
        return;
      }
    }

    // 3. Test Edge Case: Noise Simulation (only when explicitly triggered)
    if (trimmedSpeech === "SIMULATE_NOISE_EDGE_CASE") {
      voiceController.vibrate([150, 80, 150]);
      setIsNoisyScenario(true);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(
        "It is a bit noisy here. Please bring the phone closer to your mouth and say your destination again.",
        "en-IN"
      );
      return;
    }

    // 4. Transit Search & NLP Parsing
    const parsed = parseSpokenQuery(trimmedSpeech, gpsLocation.id);

    if (!parsed.success) {
      // Do NOT dump into high noise fail screen!
      // Instead, notify politely and provide clear visual fallback
      voiceController.vibrate([60]);
      setUnrecognizedSpeech(trimmedSpeech);
      triggerAudioPrompt(
        "Please select your destination from the list or tap the microphone to speak again.",
        selectedLang.code
      );
      return;
    }

    // Clear any previous error
    setUnrecognizedSpeech(null);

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

    // Ambiguity Check (e.g., E-City Phase 1 vs 2)
    if (ambiguityDetected) {
      setDisambiguationData(ambiguityDetected);
      setIsNoisyScenario(false);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(ambiguityDetected.audioPrompt, "en-IN");
      return;
    }

    // Move to Step 3: CONFIRM_ROUTE
    const route = calculateRoute(originHub.id, destHub.id, preferredMode);
    setRouteData(route);
    setCurrentState(APP_STATES.CONFIRM_ROUTE);

    const totalFare = route.fare * (count || 1);
    const modeDesc = route.mode === "METRO" ? `Metro ${route.lineOrBusNumber.split("(")[0]}` : `Bus ${route.lineOrBusNumber.split("(")[0]}`;
    
    const confirmPrompt = `From ${originHub.name} to ${destHub.name} by ${modeDesc}. Ticket price is ${totalFare} rupees. Say 'Yes' to pay, or 'Change' for bus.`;
    triggerAudioPrompt(confirmPrompt, "en-IN");
  }, [gpsLocation.id, selectedLang, triggerAudioPrompt, handleConfirmRoute, handleChangeMode, handleSelectAmbiguityOption]);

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
        console.warn("Speech recognition notice:", error);
        setIsListening(false);
      },
      (listeningState) => {
        setIsListening(listeningState);
      }
    );

    if (!started) {
      console.log("Speech recognition not available; use touch or quick sample buttons");
    }
  };

  const handleStopListening = () => {
    voiceController.stopListening();
    setIsListening(false);
    if (interimText) {
      processSpokenInput(interimText);
    }
  };

  // 1-Tap Hub Selection from quick list
  const handleSelectDestinationHub = (destHub) => {
    voiceController.vibrate([60]);
    setUnrecognizedSpeech(null);
    const originHub = gpsLocation;
    setDetectedOrigin(originHub);
    setDetectedDest(destHub);
    setTicketCount(1);

    if (destHub.hasAmbiguity) {
      const ambData = {
        hub: destHub,
        title: "Select Destination Location",
        kannadaTitle: "ನಿಮ್ಮ ನಿಖರವಾದ ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ",
        options: destHub.ambiguityOptions,
        audioPrompt: `Did you mean ${destHub.ambiguityOptions[0].name}, or ${destHub.ambiguityOptions[1].name}? Tap one or say 1 or 2.`
      };
      setDisambiguationData(ambData);
      setIsNoisyScenario(false);
      setCurrentState(APP_STATES.DISAMBIGUATE_FALLBACK);
      triggerAudioPrompt(ambData.audioPrompt, "en-IN");
      return;
    }

    const route = calculateRoute(originHub.id, destHub.id);
    setRouteData(route);
    setCurrentState(APP_STATES.CONFIRM_ROUTE);

    const modeDesc = route.mode === "METRO" ? "Metro" : "BMTC Bus";
    const confirmPrompt = `From ${originHub.name} to ${destHub.name} by ${modeDesc}. Ticket price is ${route.fare} rupees. Say 'Yes' to pay, or 'Change' for bus.`;
    triggerAudioPrompt(confirmPrompt, "en-IN");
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
    setUnrecognizedSpeech(null);
    triggerAudioPrompt(selectedLang.defaultGreeting, selectedLang.code);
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
              unrecognizedSpeech={unrecognizedSpeech}
              onStartListening={handleStartListening}
              onStopListening={handleStopListening}
              onSimulateSpeech={processSpokenInput}
              onSelectDestinationHub={handleSelectDestinationHub}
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

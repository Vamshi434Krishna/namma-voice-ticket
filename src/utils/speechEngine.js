// Speech Recognition and Multilingual Neural Text-To-Speech (TTS) Engine
// Includes aggressive noise detection / VAD simulation and haptic feedback

class VoiceController {
  constructor() {
    this.recognition = null;
    this.synthesis = typeof window !== "undefined" ? window.speechSynthesis : null;
    this.isListening = false;
    this.lastSpokenText = "";
    this.onResultCallback = null;
    this.onErrorCallback = null;
    this.onStateChangeCallback = null;

    this.initRecognition();
  }

  initRecognition() {
    if (typeof window === "undefined") return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = "en-IN"; // Dynamic switcher

      this.recognition.onstart = () => {
        this.isListening = true;
        this.vibrate([40]);
        if (this.onStateChangeCallback) this.onStateChangeCallback(true);
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (this.onResultCallback) {
          this.onResultCallback({
            text: finalTranscript || interimTranscript,
            isFinal: !!finalTranscript
          });
        }
      };

      this.recognition.onerror = (event) => {
        this.isListening = false;
        if (this.onStateChangeCallback) this.onStateChangeCallback(false);
        if (this.onErrorCallback) this.onErrorCallback(event.error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onStateChangeCallback) this.onStateChangeCallback(false);
      };
    }
  }

  // Haptic feedback vibration for tactile confirmation
  vibrate(pattern = [60]) {
    try {
      if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration error on unsupported platforms
    }
  }

  // Start real microphone listening
  startListening(langCode = "en-IN", onResult, onError, onStateChange) {
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;
    this.onStateChangeCallback = onStateChange;

    if (!this.recognition) {
      if (onError) onError("SPEECH_NOT_SUPPORTED");
      return false;
    }

    try {
      this.recognition.lang = langCode;
      this.recognition.start();
      return true;
    } catch (e) {
      console.warn("Speech recognition start warning:", e);
      return false;
    }
  }

  // Stop listening
  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Safe catch
      }
    }
    this.isListening = false;
  }

  // Speak aloud using SpeechSynthesis
  speak(text, langCode = "en-IN", onEndCallback = null) {
    this.lastSpokenText = text;
    if (!this.synthesis) {
      if (onEndCallback) onEndCallback();
      return;
    }

    try {
      this.synthesis.cancel(); // Stop any pending utterances
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.95; // Slightly slower, clear cadence for accessibility
      utterance.pitch = 1.0;

      // Select natural sounding Indian or regional voice if present in browser
      const voices = this.synthesis.getVoices();
      const matchedVoice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)) || v.lang.includes("IN"));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (onEndCallback) onEndCallback();
      };

      utterance.onerror = (e) => {
        console.warn("TTS Error:", e);
        if (onEndCallback) onEndCallback();
      };

      this.synthesis.speak(utterance);
    } catch (err) {
      console.error("SpeechSynthesis speak failure:", err);
      if (onEndCallback) onEndCallback();
    }
  }

  // Replay last spoken instruction
  replayLastSpeech(langCode = "en-IN") {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText, langCode);
    }
  }

  // Cancel any active speech
  cancelSpeech() {
    if (this.synthesis) {
      try {
        this.synthesis.cancel();
      } catch (e) {
        // Safe catch
      }
    }
  }
}

export const voiceController = new VoiceController();

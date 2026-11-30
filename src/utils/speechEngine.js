// Speech Recognition and Multilingual Neural Text-To-Speech (TTS) Engine
// Includes robust transcript buffering, graceful error recovery, and haptic feedback

class VoiceController {
  constructor() {
    this.recognition = null;
    this.synthesis = typeof window !== "undefined" ? window.speechSynthesis : null;
    this.isListening = false;
    this.lastSpokenText = "";
    this.bufferedTranscript = "";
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
      this.recognition.lang = "en-IN";

      this.recognition.onstart = () => {
        this.isListening = true;
        this.bufferedTranscript = "";
        this.vibrate([40]);
        if (this.onStateChangeCallback) this.onStateChangeCallback(true);
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          } else {
            interimTranscript += event.results[i][0].transcript + " ";
          }
        }

        const candidateText = (finalTranscript || interimTranscript).trim();
        if (candidateText) {
          this.bufferedTranscript = candidateText;
        }

        if (this.onResultCallback && candidateText) {
          this.onResultCallback({
            text: candidateText,
            isFinal: !!finalTranscript
          });
        }
      };

      this.recognition.onerror = (event) => {
        console.warn("Speech Recognition notice:", event.error);
        this.isListening = false;
        if (this.onStateChangeCallback) this.onStateChangeCallback(false);
        if (this.onErrorCallback) this.onErrorCallback(event.error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onStateChangeCallback) this.onStateChangeCallback(false);

        // If recognition ended and we have buffered text that wasn't finalized yet,
        // trigger the result callback with the accumulated speech!
        if (this.bufferedTranscript && this.onResultCallback) {
          const textToProcess = this.bufferedTranscript;
          this.bufferedTranscript = "";
          this.onResultCallback({
            text: textToProcess,
            isFinal: true
          });
        }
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
      // Safe catch
    }
  }

  // Start real microphone listening
  startListening(langCode = "en-IN", onResult, onError, onStateChange) {
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;
    this.onStateChangeCallback = onStateChange;
    this.bufferedTranscript = "";

    if (!this.recognition) {
      if (onError) onError("SPEECH_NOT_SUPPORTED");
      return false;
    }

    try {
      // If language is kn-IN, set recognition language; default to en-IN or hi-IN
      this.recognition.lang = langCode || "en-IN";
      this.recognition.start();
      return true;
    } catch (e) {
      console.warn("Speech recognition restart handling:", e);
      // If already started, stop and restart
      try {
        this.recognition.stop();
        setTimeout(() => {
          try {
            this.recognition.start();
          } catch (err) {
            console.warn("Failed restart:", err);
          }
        }, 150);
      } catch (err2) {
        // Safe catch
      }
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
      utterance.lang = langCode || "en-IN";
      utterance.rate = 0.95; // Slightly slower, clear cadence for accessibility
      utterance.pitch = 1.0;

      const voices = this.synthesis.getVoices();
      const matchedVoice = voices.find(v => v.lang.startsWith((langCode || "en").substring(0, 2)) || v.lang.includes("IN"));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (onEndCallback) onEndCallback();
      };

      utterance.onerror = (e) => {
        console.warn("TTS Notice:", e);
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

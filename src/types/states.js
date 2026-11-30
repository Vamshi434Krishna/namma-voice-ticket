// Linear 5-State Machine Definition for Namma Voice Ticket
export const APP_STATES = {
  IDLE_LISTEN: "IDLE_LISTEN",
  CONFIRM_ROUTE: "CONFIRM_ROUTE",
  DISAMBIGUATE_FALLBACK: "DISAMBIGUATE_FALLBACK",
  PAYMENT_GATEWAY: "PAYMENT_GATEWAY",
  ACTIVE_QR_TICKET: "ACTIVE_QR_TICKET"
};

export const SUPPORTED_LANGUAGES = [
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ", defaultGreeting: "ನಮಸ್ಕಾರ! ದೊಡ್ಡ ಹಸಿರು ಗುಂಡಿಯನ್ನು ಒತ್ತಿ, ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕೆಂದು ಹೇಳಿ." },
  { code: "en-IN", name: "English", nativeName: "English", defaultGreeting: "Namaskara! Tap the big green button and tell me where you are and where you want to go." },
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", defaultGreeting: "नमस्ते! बड़े हरे बटन को दबाएं और बताएं कि आप कहाँ से कहाँ जाना चाहते हैं।" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", defaultGreeting: "வணக்கம்! பச்சை பொத்தானை அழுத்தி, நீங்கள் எங்கே போக வேண்டும் என்று சொல்லுங்கள்." },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", defaultGreeting: "నమస్కారం! ఆకుపచ్చ బటన్‌ను నొక్కి, మీరు ఎక్కడికి వెళ్లాలో చెప్పండి." }
];

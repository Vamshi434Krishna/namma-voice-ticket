// Natural Language Processing and Phonetic Fuzzy Matcher for Bangalore Transit
// Supports Kannada, Kanglish, Hinglish, Tamil, Telugu, and Indian English

import { BANGALORE_HUBS } from "../data/transitData.js";

// Phonetic similarity calculation (Levenshtein distance & sound-like matching)
function calculateLevenshtein(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// Find matching hub from query string
export function matchHub(queryText) {
  if (!queryText) return null;
  const clean = queryText.toLowerCase().trim();

  // 1. Direct exact alias match
  for (const hub of BANGALORE_HUBS) {
    for (const alias of hub.aliases) {
      if (clean.includes(alias)) {
        return { hub, confidence: 0.95, matchedAlias: alias };
      }
    }
  }

  // 2. Word token match
  const tokens = clean.split(/[\s,.-]+/);
  for (const token of tokens) {
    if (token.length < 3) continue;
    for (const hub of BANGALORE_HUBS) {
      for (const alias of hub.aliases) {
        if (alias.includes(token) || token.includes(alias)) {
          return { hub, confidence: 0.85, matchedAlias: alias };
        }
      }
    }
  }

  // 3. Phonetic / Fuzzy match for heavy South Indian accents
  // (e.g., distinguishing Kengeri, Kaggadasapura, Jayanagar, JP Nagar)
  let bestMatch = null;
  let minDistance = 999;

  for (const hub of BANGALORE_HUBS) {
    for (const alias of hub.aliases) {
      for (const token of tokens) {
        if (token.length >= 4) {
          const dist = calculateLevenshtein(token, alias);
          if (dist <= 2 && dist < minDistance) {
            minDistance = dist;
            const conf = Math.max(0.65, 1 - dist / Math.max(token.length, alias.length));
            bestMatch = { hub, confidence: conf, matchedAlias: alias };
          }
        }
      }
    }
  }

  return bestMatch;
}

// Extract ticket count from speech
export function extractTicketCount(text) {
  const lower = text.toLowerCase();
  
  if (/\b(one|ondu|ek|1|single|ondhe)\b/i.test(lower)) return 1;
  if (/\b(two|eradu|do|2|double|yeradu)\b/i.test(lower)) return 2;
  if (/\b(three|mooru|teen|3)\b/i.test(lower)) return 3;
  if (/\b(four|naalku|char|4)\b/i.test(lower)) return 4;
  if (/\b(five|aidu|paanch|5)\b/i.test(lower)) return 5;
  if (/\b(six|aaru|chhe|6)\b/i.test(lower)) return 6;

  return 1; // Default to 1 ticket
}

// Detect language of spoken utterance
export function detectLanguage(text) {
  const lower = text.toLowerCase();
  
  // Kannada / Kanglish markers
  if (/(inda|ge|kodi|hogabeku|hogbeku|beku|namaskara|eradu|ondu|elli|illi|mathanadi)/i.test(lower)) {
    return { code: "kn-IN", name: "Kannada / Kanglish", label: "ಕನ್ನಡ" };
  }
  // Hindi / Hinglish markers
  if (/(jana hai|se|ko|dijiye|chahiye|ek ticket|do ticket|kaha|metro station)/i.test(lower)) {
    return { code: "hi-IN", name: "Hindi / Hinglish", label: "हिन्दी" };
  }
  // Tamil markers
  if (/(irundhu|poganum|kudunga|oru ticket|rendu)/i.test(lower)) {
    return { code: "ta-IN", name: "Tamil", label: "தமிழ்" };
  }
  // Telugu markers
  if (/(nunchi|vellali|ivvandi|oka ticket)/i.test(lower)) {
    return { code: "te-IN", name: "Telugu", label: "తెలుగు" };
  }
  
  return { code: "en-IN", name: "Indian English", label: "English" };
}

// Main Natural Language Query Parser
export function parseSpokenQuery(speechText, defaultGpsHubId = "indiranagar") {
  if (!speechText || speechText.trim().length === 0) {
    return {
      success: false,
      errorType: "EMPTY",
      message: "No speech recognized"
    };
  }

  const clean = speechText.trim();
  const lower = clean.toLowerCase();
  const detectedLang = detectLanguage(lower);
  const ticketCount = extractTicketCount(lower);

  // Check transit mode preference if user explicitly said metro or bus
  let preferredMode = null;
  if (/\b(metro|train|rail|namma metro|purple line|green line)\b/i.test(lower)) {
    preferredMode = "METRO";
  } else if (/\b(bus|bmtc|red bus|vajra|volvo)\b/i.test(lower)) {
    preferredMode = "BUS";
  }

  // Parse Code-Mixed Syntaxes:
  // Kanglish: "[Origin] inda [Dest] ge [X] ticket kodi"
  // Hinglish: "[Origin] se [Dest] jana hai"
  // English: "I am at [Origin], want to go to [Dest]" or "From [Origin] to [Dest]"
  // Tamil: "[Origin] irundhu [Dest] poganum"
  // Telugu: "[Origin] nunchi [Dest] vellali"

  let originHub = null;
  let destHub = null;
  let ambiguityDetected = null;

  // Regex splitting patterns for origin and destination
  const patterns = [
    // Kanglish: "... inda ... ge"
    { regex: /(.+?)\s+inda\s+(.+?)(?:\s+ge|\s+ticket|$)/i, originIdx: 1, destIdx: 2 },
    // Hinglish: "... se ... tak / jana hai"
    { regex: /(.+?)\s+se\s+(.+?)(?:\s+tak|\s+jana\s+hai|\s+ka\s+ticket|$)/i, originIdx: 1, destIdx: 2 },
    // English: "from ... to ..."
    { regex: /from\s+(.+?)\s+to\s+(.+?)(?:\s+ticket|$)/i, originIdx: 1, destIdx: 2 },
    // English: "i am at ... want to go to ..."
    { regex: /(?:i am at|at|starting from)\s+(.+?)(?:,\s*|\s+)want to go to\s+(.+?)(?:\s+ticket|$)/i, originIdx: 1, destIdx: 2 },
    // Tamil: "... irundhu ... poganum"
    { regex: /(.+?)\s+irundhu\s+(.+?)(?:\s+poganum|$)/i, originIdx: 1, destIdx: 2 },
    // Telugu: "... nunchi ... vellali"
    { regex: /(.+?)\s+nunchi\s+(.+?)(?:\s+vellali|$)/i, originIdx: 1, destIdx: 2 }
  ];

  for (const pat of patterns) {
    const match = lower.match(pat.regex);
    if (match) {
      const origMatch = matchHub(match[pat.originIdx]);
      const destMatch = matchHub(match[pat.destIdx]);
      if (origMatch) originHub = origMatch.hub;
      if (destMatch) destHub = destMatch.hub;
      if (originHub && destHub) break;
    }
  }

  // If origin/dest not found via strict pair patterns, scan for isolated indicators
  if (!destHub) {
    // "to [Dest]" or "[Dest] ge" or "[Dest] jana hai"
    const destMatch = lower.match(/(?:to|ge|jana hai|varaku|poganum)\s+([a-z0-9\s]+)/i) ||
                      lower.match(/([a-z0-9\s]+)\s+(?:ge|jana hai|poganum)/i);
    if (destMatch) {
      const matched = matchHub(destMatch[1]);
      if (matched) destHub = matched.hub;
    }
  }

  if (!originHub) {
    // Check "from [Origin]" or "[Origin] inda"
    const origMatch = lower.match(/(?:from|inda|nunchi|se|at)\s+([a-z0-9\s]+)/i);
    if (origMatch) {
      const matched = matchHub(origMatch[1]);
      if (matched && matched.hub.id !== destHub?.id) originHub = matched.hub;
    }
  }

  // If still missing, check all 15 hubs mentioned anywhere in the utterance
  if (!originHub || !destHub) {
    const identified = [];
    for (const hub of BANGALORE_HUBS) {
      for (const alias of hub.aliases) {
        const idx = lower.indexOf(alias);
        if (idx !== -1) {
          identified.push({ hub, idx, alias });
          break;
        }
      }
    }
    // Sort by position in speech
    identified.sort((a, b) => a.idx - b.idx);

    if (identified.length >= 2) {
      if (!originHub) originHub = identified[0].hub;
      if (!destHub) destHub = identified[1].hub;
    } else if (identified.length === 1) {
      // Single hub specified: Check whether it's origin or destination
      if (/(to|ge|jana hai|reach|destination)/i.test(lower)) {
        destHub = identified[0].hub;
      } else {
        destHub = identified[0].hub;
      }
    }
  }

  // EDGE CASE: If user omits origin (e.g. "To Whitefield" or "Whitefield ge hogbeku"),
  // automatically use GPS to infer the nearest hub
  let usedGpsOrigin = false;
  if (!originHub && destHub) {
    const defaultHub = BANGALORE_HUBS.find(h => h.id === defaultGpsHubId) || BANGALORE_HUBS[1]; // Indiranagar
    originHub = defaultHub;
    usedGpsOrigin = true;
  }

  // EDGE CASE: Disambiguation Check (e.g. "Electronic City Phase 1 vs Phase 2")
  if (destHub?.hasAmbiguity) {
    ambiguityDetected = {
      hub: destHub,
      title: "Select Destination Location",
      kannadaTitle: "ನಿಮ್ಮ ನಿಖರವಾದ ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ",
      options: destHub.ambiguityOptions,
      audioPrompt: `Did you mean ${destHub.ambiguityOptions[0].name}, or ${destHub.ambiguityOptions[1].name}? Tap one or say 1 or 2.`
    };
  }

  if (!destHub) {
    return {
      success: false,
      errorType: "DESTINATION_NOT_FOUND",
      detectedLang,
      speechText,
      message: "Could not identify destination. Please tap and speak clearly."
    };
  }

  return {
    success: true,
    speechText,
    detectedLang,
    ticketCount,
    originHub,
    destHub,
    usedGpsOrigin,
    preferredMode,
    ambiguityDetected
  };
}

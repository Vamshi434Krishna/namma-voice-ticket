// Natural Language Processing and Multi-lingual Phonetic Matcher for Bangalore Transit
// Supports Kannada, Kanglish, Hinglish, Tamil, Telugu, and Indian English

import { BANGALORE_HUBS } from "../data/transitData.js";

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Normalize text for resilient matching (keeps Unicode letters/marks intact)
export function normalizeText(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?'"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Levenshtein distance for fuzzy phonetic similarity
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

// Check if string contains alias as whole word or long substring
function containsAlias(text, alias) {
  const t = text.toLowerCase();
  const a = alias.toLowerCase();
  if (a.length <= 4) {
    // Exact word boundary check for short aliases so 'ctr' won't match inside 'electronic'
    const reg = new RegExp(`(^|\\s)${escapeRegExp(a)}(\\s|$)`, "i");
    return reg.test(t);
  }
  return t.includes(a);
}

// Match spoken string to one of the 15 Bangalore Hubs
export function matchHub(queryText) {
  if (!queryText) return null;
  const raw = queryText.trim();
  const clean = normalizeText(queryText);
  if (!clean && !raw) return null;

  // 1. Exact alias or Kannada Unicode script match
  for (const hub of BANGALORE_HUBS) {
    if (raw.includes(hub.kannadaName) || clean === hub.name.toLowerCase()) {
      return { hub, confidence: 0.98, matchedAlias: hub.name };
    }
    for (const alias of hub.aliases) {
      if (raw.includes(alias) || containsAlias(clean, alias)) {
        return { hub, confidence: 0.95, matchedAlias: alias };
      }
    }
  }

  // Common phonetic variations & spaced names mapping
  const variationMap = [
    { regex: /(^|\s)(white\s*field|itpl|kadugodi|hope\s*farm)($|\s)/i, hubId: "whitefield" },
    { regex: /(^|\s)(indira\s*nagar|cmh|100\s*feet|100ft)($|\s)/i, hubId: "indiranagar" },
    { regex: /(^|\s)(majestic|kempegowda|city\s*railway|ksr)($|\s)/i, hubId: "majestic" },
    { regex: /(^|\s)(kora\s*mangala|koramangala|sony\s*world|forum)($|\s)/i, hubId: "koramangala" },
    { regex: /(^|\s)(electronic\s*city|e\s*city|ecity|infy|wipro)($|\s)/i, hubId: "electronic_city" },
    { regex: /(^|\s)(silk\s*board|silkboard|csb|madiwala)($|\s)/i, hubId: "silk_board" },
    { regex: /(^|\s)(jaya\s*nagar|jayanagar|4th\s*block|south\s*end)($|\s)/i, hubId: "jayanagar" },
    { regex: /(^|\s)(malles\s*waram|malleshwaram|sampige|8th\s*cross)($|\s)/i, hubId: "malleshwaram" },
    { regex: /(^|\s)(hebbal|hebbala|esteem)($|\s)/i, hubId: "hebbal" },
    { regex: /(^|\s)(yelahanka|nes|satellite)($|\s)/i, hubId: "yelahanka" },
    { regex: /(^|\s)(kengeri|mysore\s*road)($|\s)/i, hubId: "kengeri" },
    { regex: /(^|\s)(banashankari|bsk|banasankari)($|\s)/i, hubId: "banashankari" },
    { regex: /(^|\s)(marathahalli|marathalli|kalamandir|multiplex)($|\s)/i, hubId: "marathahalli" },
    { regex: /(^|\s)(mg\s*road|m\s*g\s*road|brigade|church\s*street|trinity)($|\s)/i, hubId: "mg_road" },
    { regex: /(^|\s)(yeshwantpur|yeshwanthpur|yesvantpur|apmc)($|\s)/i, hubId: "yeshwantpur" }
  ];

  for (const v of variationMap) {
    if (v.regex.test(clean) || v.regex.test(raw)) {
      const hub = BANGALORE_HUBS.find(h => h.id === v.hubId);
      if (hub) return { hub, confidence: 0.92, matchedAlias: v.hubId };
    }
  }

  // 2. Word Token fuzzy match (South Indian phonology tolerance)
  const tokens = clean.split(/\s+/).filter(t => t.length >= 3);
  for (const token of tokens) {
    for (const hub of BANGALORE_HUBS) {
      for (const alias of hub.aliases) {
        if (alias.toLowerCase() === token) {
          return { hub, confidence: 0.90, matchedAlias: alias };
        }
        if (token.length >= 4 && alias.length >= 4) {
          const dist = calculateLevenshtein(token, alias.toLowerCase());
          if (dist <= 1) {
            return { hub, confidence: 0.82, matchedAlias: alias };
          }
        }
      }
    }
  }

  return null;
}

// Extract ticket passenger count
export function extractTicketCount(text) {
  const lower = text.toLowerCase();

  if (/(^|\s)(one|ondu|ondhe|ond|ek|1|single|ಒಂದು|೧)($|\s)/i.test(lower)) return 1;
  if (/(^|\s)(two|eradu|yeradu|do|2|double|erdu|ಎರಡು|೨)($|\s)/i.test(lower)) return 2;
  if (/(^|\s)(three|mooru|muru|teen|3|ಮೂರು|೩)($|\s)/i.test(lower)) return 3;
  if (/(^|\s)(four|naalku|nalku|char|4|ನಾಲ್ಕು|೪)($|\s)/i.test(lower)) return 4;
  if (/(^|\s)(five|aidu|aydu|paanch|5|ಐದು|೫)($|\s)/i.test(lower)) return 5;
  if (/(^|\s)(six|aaru|aru|chhe|6|ಆರು|೬)($|\s)/i.test(lower)) return 6;

  return 1;
}

// Detect spoken language from markers
export function detectLanguage(text) {
  const lower = text.toLowerCase();

  if (/(inda|ge|kodi|hogabeku|hogbeku|beku|namaskara|eradu|ondu|elli|illi|mathanadi|ಹೋಗ|ಬೇಕು|ಕೊಡಿ|ನಮಸ್ಕಾರ|ಇಂದ|ಗೆ)/i.test(lower) || /[\u0C80-\u0CFF]/.test(text)) {
    return { code: "kn-IN", name: "Kannada / Kanglish", label: "ಕನ್ನಡ" };
  }
  if (/(jana hai|se|ko|dijiye|chahiye|ek ticket|do ticket|kaha|metro station|जाना है|टिकट)/i.test(lower) || /[\u0900-\u097F]/.test(text)) {
    return { code: "hi-IN", name: "Hindi / Hinglish", label: "हिन्दी" };
  }
  if (/(irundhu|poganum|kudunga|oru ticket|rendu)/i.test(lower) || /[\u0B80-\u0BFF]/.test(text)) {
    return { code: "ta-IN", name: "Tamil", label: "தமிழ்" };
  }
  if (/(nunchi|vellali|ivvandi|oka ticket)/i.test(lower) || /[\u0C00-\u0C7F]/.test(text)) {
    return { code: "te-IN", name: "Telugu", label: "తెలుగు" };
  }

  return { code: "en-IN", name: "Indian English", label: "English" };
}

// Check conversational commands for Confirm / Change / Disambiguation
export function detectVoiceCommand(text) {
  if (!text) return null;
  const raw = text.trim();
  const lower = normalizeText(text);

  // Affirmative / Confirmation command
  if (
    /(^|\s)(yes|pay|ha|haa|correct|proceed|confirm|kodi|sari|houdu|thago|ok|okay|yep|sure|continue)($|\s)/i.test(lower) ||
    raw.includes("ಹೌದು") || raw.includes("ಸರಿ") || raw.includes("ಕೊಡಿ")
  ) {
    return { type: "CONFIRM_YES" };
  }

  // Change / Switch Mode command
  if (
    /(^|\s)(change|badalisi|bus|metro|switch|alternate|beda|bedi|no|nahi|different|train)($|\s)/i.test(lower) ||
    raw.includes("ಬದಲಿಸಿ") || raw.includes("ಬೇಡ")
  ) {
    return { type: "CHANGE_MODE" };
  }

  // Disambiguation Option 1
  if (
    /(^|\s)(1|one|ondu|ondhu|phase 1|first|left)($|\s)/i.test(lower) ||
    raw.includes("ಒಂದು") || raw.includes("೧")
  ) {
    return { type: "SELECT_OPTION_1" };
  }

  // Disambiguation Option 2
  if (
    /(^|\s)(2|two|eradu|yeradu|phase 2|second|right)($|\s)/i.test(lower) ||
    raw.includes("ಎರಡು") || raw.includes("೨")
  ) {
    return { type: "SELECT_OPTION_2" };
  }

  return null;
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
  const detectedLang = detectLanguage(speechText);
  const ticketCount = extractTicketCount(lower);

  let preferredMode = null;
  if (/(^|\s)(metro|train|rail|namma metro|purple line|green line|ಮೆಟ್ರೋ)($|\s)/i.test(lower)) {
    preferredMode = "METRO";
  } else if (/(^|\s)(bus|bmtc|red bus|vajra|volvo|ಬಸ್)($|\s)/i.test(lower)) {
    preferredMode = "BUS";
  }

  let originHub = null;
  let destHub = null;
  let ambiguityDetected = null;

  // Multi-pattern origin & destination extractors (including Kannada Unicode postpositions)
  const patterns = [
    // Kannada Unicode: "... ಇಂದ ... ಗೆ / ಟಿಕೆಟ್"
    { regex: /(.+?)\s+ಇಂದ\s+(.+?)(?:\s+ಗೆ|\s+ಟಿಕೆಟ್|\s+ಹೋಗಬೇಕು|$)/u, originIdx: 1, destIdx: 2 },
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

  // Scan isolated indicators (Unicode-aware)
  if (!destHub) {
    const destMatch =
      lower.match(/(?:to|ge|jana hai|varaku|poganum|reach|for|towards)\s+([\p{L}0-9\s]+)/iu) ||
      lower.match(/([\p{L}0-9\s]+)\s+(?:ge|ಗೆ|jana hai|poganum)/iu);
    if (destMatch) {
      const matched = matchHub(destMatch[1]);
      if (matched) destHub = matched.hub;
    }
  }

  if (!originHub) {
    const origMatch = lower.match(/(?:from|inda|ಇಂದ|nunchi|se|at|starting)\s+([\p{L}0-9\s]+)/iu);
    if (origMatch) {
      const matched = matchHub(origMatch[1]);
      if (matched && matched.hub.id !== destHub?.id) originHub = matched.hub;
    }
  }

  // Full-scan for all 15 Bangalore hubs in the utterance
  if (!originHub || !destHub) {
    const identified = [];
    for (const hub of BANGALORE_HUBS) {
      for (const alias of hub.aliases) {
        if (containsAlias(lower, alias) || containsAlias(clean, alias)) {
          const idx = lower.indexOf(alias.toLowerCase());
          identified.push({ hub, idx: idx >= 0 ? idx : clean.indexOf(alias), alias });
          break;
        }
      }
    }
    identified.sort((a, b) => a.idx - b.idx);

    if (identified.length >= 2) {
      if (!originHub) originHub = identified[0].hub;
      if (!destHub) destHub = identified.find(item => item.hub.id !== originHub.id)?.hub || identified[1].hub;
    } else if (identified.length === 1) {
      destHub = identified[0].hub;
    }
  }

  // Fallback: fuzzy match entire query
  if (!destHub) {
    const fallbackMatch = matchHub(clean);
    if (fallbackMatch) {
      destHub = fallbackMatch.hub;
    }
  }

  // Auto-infer origin via GPS if origin is omitted
  let usedGpsOrigin = false;
  if (!originHub && destHub) {
    const defaultHub = BANGALORE_HUBS.find(h => h.id === defaultGpsHubId) || BANGALORE_HUBS[1];
    originHub = defaultHub;
    usedGpsOrigin = true;
  }

  if (!destHub) {
    return {
      success: false,
      errorType: "DESTINATION_NOT_FOUND",
      detectedLang,
      speechText,
      message: `Could not identify station from: "${speechText}"`
    };
  }

  // Guard against same origin and destination
  if (originHub && destHub && originHub.id === destHub.id) {
    return {
      success: false,
      errorType: "SAME_ORIGIN_DEST",
      detectedLang,
      speechText,
      hub: destHub,
      message: `Origin and destination are both ${destHub.name}. Please choose a different destination.`
    };
  }

  // Ambiguity check (e.g. Electronic City Phase 1 vs Phase 2)
  if (destHub.hasAmbiguity) {
    ambiguityDetected = {
      hub: destHub,
      title: "Select Destination Location",
      kannadaTitle: "ನಿಮ್ಮ ನಿಖರವಾದ ನಿಲ್ದಾಣವನ್ನು ಆರಿಸಿ",
      options: destHub.ambiguityOptions,
      audioPrompt: `Did you mean ${destHub.ambiguityOptions[0].name}, or ${destHub.ambiguityOptions[1].name}? Tap one or say 1 or 2.`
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

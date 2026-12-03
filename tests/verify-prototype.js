// Comprehensive Test Suite for Namma Voice Ticket
// Validates Bangalore transit hubs, Kannada Unicode NLP, conversational commands, and fare engine

import { BANGALORE_HUBS, calculateRoute } from "../src/data/transitData.js";
import { parseSpokenQuery, detectVoiceCommand } from "../src/utils/nlpParser.js";

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    failed++;
  }
}

console.log("=== RUNNING EXTENSIVE TESTS FOR NAMMA VOICE TICKET ===");

// 1. Hubs check
assert(BANGALORE_HUBS.length === 15, `15 Major Bangalore Hubs pre-loaded (got ${BANGALORE_HUBS.length})`);

// 2. Kannada Unicode Script Parsing Test (single hub + multi-hub Kannada postpositions)
const testKannadaScript = parseSpokenQuery("ಮೆಜೆಸ್ಟಿಕ್");
assert(testKannadaScript.success, "Kannada Unicode script matched successfully");
assert(testKannadaScript.destHub.id === "majestic", `Destination is Majestic (got ${testKannadaScript.destHub?.id})`);

const testKannadaWhitefield = parseSpokenQuery("ವೈಟ್‌ಫೀಲ್ಡ್");
assert(testKannadaWhitefield.success, "Kannada Whitefield parsed successfully");
assert(testKannadaWhitefield.destHub.id === "whitefield", `Destination is Whitefield (got ${testKannadaWhitefield.destHub?.id})`);

const testKannadaMulti = parseSpokenQuery("ಮೆಜೆಸ್ಟಿಕ್ ಇಂದ ವೈಟ್‌ಫೀಲ್ಡ್ ಗೆ");
assert(testKannadaMulti.success, "Kannada multi-stop sentence parsed successfully");
assert(testKannadaMulti.originHub.id === "majestic", `Kannada origin is Majestic (got ${testKannadaMulti.originHub?.id})`);
assert(testKannadaMulti.destHub.id === "whitefield", `Kannada dest is Whitefield (got ${testKannadaMulti.destHub?.id})`);

// 3. Kanglish Speech Parsing Test
const testKanglish = parseSpokenQuery("Majestic inda Electronic City ge one ticket kodi");
assert(testKanglish.success, "Kanglish query parsed successfully");
assert(testKanglish.originHub.id === "majestic", `Origin is Majestic (got ${testKanglish.originHub?.id})`);
assert(testKanglish.destHub.id === "electronic_city", `Destination is Electronic City (got ${testKanglish.destHub?.id})`);
assert(testKanglish.ticketCount === 1, `Ticket count is 1 (got ${testKanglish.ticketCount})`);

// 4. Hinglish Speech Parsing Test
const testHinglish = parseSpokenQuery("Indiranagar metro station jana hai", "majestic");
assert(testHinglish.success, "Hinglish query parsed successfully");
assert(testHinglish.destHub.id === "indiranagar", `Destination is Indiranagar (got ${testHinglish.destHub?.id})`);
assert(testHinglish.preferredMode === "METRO", "Preferred mode is METRO");

// 5. Conversational Voice Commands (Yes / Change / Disambiguation)
const cmdYes = detectVoiceCommand("Yes");
assert(cmdYes?.type === "CONFIRM_YES", "Detected 'Yes' confirm command");

const cmdHoudu = detectVoiceCommand("ಹೌದು");
assert(cmdHoudu?.type === "CONFIRM_YES", "Detected Kannada 'ಹೌದು' confirm command");

const cmdChange = detectVoiceCommand("Change");
assert(cmdChange?.type === "CHANGE_MODE", "Detected 'Change' command");

const cmdBadalisi = detectVoiceCommand("ಬದಲಿಸಿ");
assert(cmdBadalisi?.type === "CHANGE_MODE", "Detected Kannada 'ಬದಲಿಸಿ' command");

const cmdOpt1 = detectVoiceCommand("1");
assert(cmdOpt1?.type === "SELECT_OPTION_1", "Detected Option 1 command");

const cmdOpt2 = detectVoiceCommand("Phase 2");
assert(cmdOpt2?.type === "SELECT_OPTION_2", "Detected Option 2 command");

// 6. English Sentence Parsing
const testEnglish = parseSpokenQuery("I am at Indiranagar, want to go to Majestic");
assert(testEnglish.success, "English query parsed");
assert(testEnglish.originHub.id === "indiranagar", `Origin is Indiranagar (got ${testEnglish.originHub?.id})`);
assert(testEnglish.destHub.id === "majestic", `Destination is Majestic (got ${testEnglish.destHub?.id})`);

// 7. Multi-passenger Count Extraction
const testTwoPax = parseSpokenQuery("Kempegowda inda Whitefield ge eradu ticket");
assert(testTwoPax.success, "Multi-passenger query parsed");
assert(testTwoPax.ticketCount === 2, `Ticket count extracted as 2 (eradu) (got ${testTwoPax.ticketCount})`);

// 8. Missing Origin with Auto-GPS Fallback
const testMissingOrigin = parseSpokenQuery("To Whitefield", "indiranagar");
assert(testMissingOrigin.success, "Missing origin handled via GPS");
assert(testMissingOrigin.usedGpsOrigin, "Used GPS fallback flag is set");
assert(testMissingOrigin.originHub.id === "indiranagar", "Default GPS location assigned as origin");
assert(testMissingOrigin.destHub.id === "whitefield", "Destination is Whitefield");

// 9. Guard against same origin and destination
const testSameStop = parseSpokenQuery("Indiranagar", "indiranagar");
assert(!testSameStop.success && testSameStop.errorType === "SAME_ORIGIN_DEST", "Rejects booking when GPS origin equals destination");

// 10. Edge Case: Ambiguity Detection (Electronic City Phase 1 vs Phase 2)
const testAmbiguity = parseSpokenQuery("Electronic City", "majestic");
assert(testAmbiguity.success, "Ambiguity parsed");
assert(testAmbiguity.ambiguityDetected !== null, "Ambiguity object populated");
assert(testAmbiguity.ambiguityDetected.options.length === 2, "Offers exactly 2 disambiguation cards");

// 11. Route & Fare Engine Calculation + Alternate Mode Toggle
const routeMetro = calculateRoute("indiranagar", "majestic");
assert(routeMetro.mode === "METRO", "Indiranagar to Majestic selects Purple Line Metro");
assert(routeMetro.fare >= 10 && routeMetro.fare <= 60, `Fare is realistic between ₹10 and ₹60 (got ₹${routeMetro.fare})`);
assert(routeMetro.alternateMode === "BUS", "Metro route alternates to BMTC Bus");

const routeBus = calculateRoute("silk_board", "hebbal");
assert(routeBus.mode === "BUS", "Silk Board to Hebbal selects BMTC Bus (500D Outer Ring Road)");
assert(routeBus.lineOrBusNumber.includes("500D"), `Assigned route 500D (got ${routeBus.lineOrBusNumber})`);
assert(routeBus.fare >= 10 && routeBus.fare <= 60, `BMTC Fare is within ₹10-₹60 (got ₹${routeBus.fare})`);
assert(routeBus.alternateMode === "BUS_AC", `Non-Metro route alternates to BMTC AC Vajra (got ${routeBus.alternateMode})`);

const routeAcBus = calculateRoute("silk_board", "hebbal", routeBus.alternateMode);
assert(routeAcBus.mode === "BUS_AC", "Switching non-Metro route activates BMTC Vajra AC Volvo");
assert(routeAcBus.fare > routeBus.fare && routeAcBus.fare <= 60, `AC Vajra fare higher than ordinary & <= ₹60 (got ₹${routeAcBus.fare})`);

console.log("\n=================================");
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("=================================");

if (failed > 0) {
  process.exit(1);
} else {
  console.log(`🚀 ALL ${passed} NLP, KANNADA SCRIPT, AND ROUTE TESTS PASSED!`);
}

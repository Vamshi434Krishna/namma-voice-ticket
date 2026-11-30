// Automated Test Suite for Namma Voice Ticket
// Validates Bangalore transit hubs, NLP parser, edge cases, and fare engine

import { BANGALORE_HUBS, calculateRoute } from "../src/data/transitData.js";
import { parseSpokenQuery, extractTicketCount, matchHub } from "../src/utils/nlpParser.js";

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

console.log("=== RUNNING TESTS FOR NAMMA VOICE TICKET ===");

// 1. Transit Hubs & Mock Data
assert(BANGALORE_HUBS.length === 15, `15 Major Bangalore Hubs pre-loaded (got ${BANGALORE_HUBS.length})`);
const majestic = BANGALORE_HUBS.find(h => h.id === "majestic");
assert(majestic && majestic.aliases.includes("kempegowda"), "Majestic aliases include colloquial Kempegowda");

// 2. Kanglish Speech Parsing Test
const testKanglish = parseSpokenQuery("Majestic inda Electronic City ge one ticket kodi");
assert(testKanglish.success, "Kanglish query parsed successfully");
assert(testKanglish.originHub.id === "majestic", `Origin is Majestic (got ${testKanglish.originHub?.id})`);
assert(testKanglish.destHub.id === "electronic_city", `Destination is Electronic City (got ${testKanglish.destHub?.id})`);
assert(testKanglish.ticketCount === 1, `Ticket count is 1 (got ${testKanglish.ticketCount})`);

// 3. Hinglish Speech Parsing Test
const testHinglish = parseSpokenQuery("Indiranagar metro station jana hai", "majestic");
assert(testHinglish.success, "Hinglish query parsed successfully");
assert(testHinglish.destHub.id === "indiranagar", `Destination is Indiranagar (got ${testHinglish.destHub?.id})`);
assert(testHinglish.preferredMode === "METRO", "Preferred mode is METRO");

// 4. Kannada & Colloquial Landmark Match
const testKannada = parseSpokenQuery("Jayanagar 4th Block inda Marathahalli");
assert(testKannada.success, "Kannada colloquial query parsed");
assert(testKannada.originHub.id === "jayanagar", `Origin is Jayanagar 4th block (got ${testKannada.originHub?.id})`);
assert(testKannada.destHub.id === "marathahalli", `Destination is Marathahalli (got ${testKannada.destHub?.id})`);

// 5. English Sentence Parsing
const testEnglish = parseSpokenQuery("I am at Indiranagar, want to go to Majestic");
assert(testEnglish.success, "English query parsed");
assert(testEnglish.originHub.id === "indiranagar", `Origin is Indiranagar (got ${testEnglish.originHub?.id})`);
assert(testEnglish.destHub.id === "majestic", `Destination is Majestic (got ${testEnglish.destHub?.id})`);

// 6. Multi-passenger Count Extraction
const testTwoPax = parseSpokenQuery("Kempegowda inda Whitefield ge eradu ticket");
assert(testTwoPax.success, "Multi-passenger query parsed");
assert(testTwoPax.ticketCount === 2, `Ticket count extracted as 2 (eradu) (got ${testTwoPax.ticketCount})`);

// 7. Edge Case: Missing Origin with Auto-GPS Fallback
const testMissingOrigin = parseSpokenQuery("To Whitefield", "indiranagar");
assert(testMissingOrigin.success, "Missing origin handled via GPS");
assert(testMissingOrigin.usedGpsOrigin, "Used GPS fallback flag is set");
assert(testMissingOrigin.originHub.id === "indiranagar", "Default GPS location assigned as origin");
assert(testMissingOrigin.destHub.id === "whitefield", "Destination is Whitefield");

// 8. Edge Case: Ambiguity Detection (Electronic City Phase 1 vs Phase 2)
const testAmbiguity = parseSpokenQuery("Electronic City", "majestic");
assert(testAmbiguity.success, "Ambiguity parsed");
assert(testAmbiguity.ambiguityDetected !== null, "Ambiguity object populated");
assert(testAmbiguity.ambiguityDetected.options.length === 2, "Offers exactly 2 disambiguation cards");

// 9. Route & Fare Engine Calculation
const routeMetro = calculateRoute("indiranagar", "majestic");
assert(routeMetro.mode === "METRO", "Indiranagar to Majestic selects Purple Line Metro");
assert(routeMetro.fare >= 10 && routeMetro.fare <= 60, `Fare is realistic between ₹10 and ₹60 (got ₹${routeMetro.fare})`);

const routeBus = calculateRoute("silk_board", "hebbal");
assert(routeBus.mode === "BUS", "Silk Board to Hebbal selects BMTC Bus (500D Outer Ring Road)");
assert(routeBus.lineOrBusNumber.includes("500D"), `Assigned route 500D (got ${routeBus.lineOrBusNumber})`);
assert(routeBus.fare >= 10 && routeBus.fare <= 60, `BMTC Fare is within ₹10-₹60 (got ₹${routeBus.fare})`);

console.log("\n=================================");
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("=================================");

if (failed > 0) {
  process.exit(1);
} else {
  console.log("🚀 ALL PROTOTYPE LOGIC TESTS PASSED ACCORDING TO SPECIFICATIONS!");
}

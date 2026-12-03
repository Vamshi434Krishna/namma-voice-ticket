// Comprehensive Bangalore Transit Data for Namma Voice Ticket
// Covers 15 Major Bangalore Hubs, Metro Lines, BMTC Routes, and Multilingual Aliases (Kannada & English)

export const BANGALORE_HUBS = [
  {
    id: "majestic",
    name: "Majestic",
    kannadaName: "ಮೆಜೆಸ್ಟಿಕ್ (ಕೆಂಪೇಗೌಡ)",
    aliases: [
      "majestic", "kempegowda", "kempegowda bus stand", "city railway station",
      "ksr railway", "kg station", "railway station", "majestic stand", "interchange",
      "kbs", "sangam", "ಕೆಂಪೇಗೌಡ", "ಮೆಜೆಸ್ಟಿಕ್", "ರೈಲ್ವೆ ನಿಲ್ದಾಣ", "ಕೆಎಸ್ಆರ್"
    ],
    metroLine: "Purple & Green Line Interchange",
    metroColor: "#800080",
    busHub: "Kempegowda Bus Station (Terminal 1-4)",
    popularBuses: ["500D", "335E", "365", "G-4", "201G", "V-356Z", "SBS-1K"],
    landmarks: "Sangam Theatre, City Railway Station, Shantala Silk",
    lat: 12.9767,
    lng: 77.5713,
    zone: "Central"
  },
  {
    id: "indiranagar",
    name: "Indiranagar",
    kannadaName: "ಇಂದಿರಾನಗರ",
    aliases: [
      "indiranagar", "indira nagar", "100ft road", "cmh road", "chinmaya mission",
      "defense colony", "indiranagar metro", "100 feet road", "100ft",
      "ಇಂದಿರಾನಗರ", "ಇಂದಿರಾ ನಗರ", "ಸಿಎಂಎಚ್", "ಸಿಎಂಎಚ್ ರಸ್ತೆ"
    ],
    metroLine: "Purple Line",
    metroColor: "#7B1FA2",
    busHub: "Indiranagar 100ft Road / CMH Road Junction",
    popularBuses: ["314A", "MF-1", "335E", "K-2", "201"],
    landmarks: "CMH Hospital, 100ft Road Shopping Hub, Metro Pillar 100",
    lat: 12.9784,
    lng: 77.6408,
    zone: "East"
  },
  {
    id: "koramangala",
    name: "Koramangala",
    kannadaName: "ಕೋರಮಂಗಲ",
    aliases: [
      "koramangala", "sony world", "sony world signal", "forum mall", "80ft road",
      "koramangala 5th block", "koramangala checkpost", "st johns", "water tank",
      "kora", "ಕೋರಮಂಗಲ", "ಸೋನಿ ವರ್ಲ್ಡ್", "ಫೋರಂ"
    ],
    metroLine: "Yellow Line (Nearby Dairy Circle / Silk Board)",
    metroColor: "#FBC02D",
    busHub: "Koramangala TTMC",
    popularBuses: ["G-3", "201G", "340E", "342F", "K-1"],
    landmarks: "Sony World Signal, Forum Mall, Jyoti Nivas College",
    lat: 12.9352,
    lng: 77.6245,
    zone: "South-East"
  },
  {
    id: "whitefield",
    name: "Whitefield",
    kannadaName: "ವೈಟ್‌ಫೀಲ್ಡ್ (ಐಟಿಪಿಎಲ್)",
    aliases: [
      "whitefield", "white field", "itpl", "hope farm", "kadugodi", "channasandra",
      "pattandur agrahara", "vaidehi", "gr tech park", "white feild",
      "ವೈಟ್‌ಫೀಲ್ಡ್", "ವೈಟ್ ಫೀಲ್ಡ್", "ಐಟಿಪಿಎಲ್", "ಕಾಡುಗೋಡಿ", "ಹೋಪ್ ಫಾರ್ಮ್"
    ],
    metroLine: "Purple Line",
    metroColor: "#7B1FA2",
    busHub: "ITPL / Kadugodi Bus Stand",
    popularBuses: ["335E", "500D", "MF-5", "SBS-1K", "V-335E"],
    landmarks: "ITPL Tech Park, Hope Farm Junction, Sri Sathya Sai Hospital",
    lat: 12.9698,
    lng: 77.7499,
    zone: "East"
  },
  {
    id: "electronic_city",
    name: "Electronic City",
    kannadaName: "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ",
    aliases: [
      "electronic city", "e-city", "ecity", "e city", "phase 1", "phase 2", "infy gate",
      "wipro gate", "toll gate", "velankani", "electronic city flyover", "electronic",
      "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ", "ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಸಿಟಿ", "ಇ-ಸಿಟಿ", "ಇ ಸಿಟಿ"
    ],
    hasAmbiguity: true,
    ambiguityOptions: [
      { id: "electronic_city_phase_1", name: "Electronic City Phase 1", landmark: "Near Infosys Gate 1 & Wipro Campus" },
      { id: "electronic_city_phase_2", name: "Electronic City Phase 2", landmark: "Near Tech Mahindra & TCS Think Campus" }
    ],
    metroLine: "Yellow Line",
    metroColor: "#FBC02D",
    busHub: "Electronic City Toll Gate / Phase 1 Depot",
    popularBuses: ["356C", "356CW", "600F", "V-356Z", "500EB"],
    landmarks: "Infosys Campus, Elevated Toll Gate, NeoTown",
    lat: 12.8399,
    lng: 77.6770,
    zone: "South"
  },
  {
    id: "silk_board",
    name: "Silk Board",
    kannadaName: "ಸಿಲ್ಕ್ ಬೋರ್ಡ್",
    aliases: [
      "silk board", "silkboard", "central silk board", "silk board junction",
      "madiwala flyover", "csb", "silk",
      "ಸಿಲ್ಕ್ ಬೋರ್ಡ್", "ಸಿಲ್ಕ್ಬೋರ್ಡ್", "ಸಿಲ್ಕ್ ಬೋರ್ಡ್ ಜಂಕ್ಷನ್", "ಮಡಿವಾಳ"
    ],
    metroLine: "Yellow & Blue Line Interchange",
    metroColor: "#FBC02D",
    busHub: "Central Silk Board Junction",
    popularBuses: ["500D", "500A", "600F", "356C", "201G", "K-3"],
    landmarks: "Central Silk Board Building, Madiwala Lake, ORR Junction",
    lat: 12.9177,
    lng: 77.6238,
    zone: "South"
  },
  {
    id: "jayanagar",
    name: "Jayanagar",
    kannadaName: "ಜಯನಗರ",
    aliases: [
      "jayanagar", "jayanagar 4th block", "jaya nagar", "south end circle",
      "jayanagar ttmc", "4th block bus stand", "cool joint", "4th block",
      "ಜಯನಗರ", "ಜಯ ನಗರ", "೪ನೇ ಬ್ಲಾಕ್", "ಸೌತ್ ಎಂಡ್"
    ],
    metroLine: "Green Line",
    metroColor: "#2E7D32",
    busHub: "Jayanagar 4th Block TTMC",
    popularBuses: ["215H", "18", "25", "2", "365", "60A"],
    landmarks: "4th Block Complex, South End Circle, Madhavan Park",
    lat: 12.9308,
    lng: 77.5838,
    zone: "South"
  },
  {
    id: "malleshwaram",
    name: "Malleshwaram",
    kannadaName: "ಮಲ್ಲೇಶ್ವರಂ",
    aliases: [
      "malleshwaram", "malleswaram", "sampige road", "8th cross", "18th cross",
      "margosa road", "malleshwaram circle", "mantri square", "ctr",
      "ಮಲ್ಲೇಶ್ವರಂ", "ಮಲ್ಲೇಶ್ವರ", "ಸಂಪಿಗೆ ರಸ್ತೆ", "೮ನೇ ಕ್ರಾಸ್"
    ],
    metroLine: "Green Line (Sampige Road / Srirampura)",
    metroColor: "#2E7D32",
    busHub: "Malleshwaram 18th Cross Bus Stand",
    popularBuses: ["252", "276", "96", "99", "18th Cross Shuttle"],
    landmarks: "Mantri Square Mall, CTR Benne Dosa, Kadu Malleshwara Temple",
    lat: 12.9982,
    lng: 77.5703,
    zone: "North-West"
  },
  {
    id: "hebbal",
    name: "Hebbal",
    kannadaName: "ಹೆಬ್ಬಾಳ",
    aliases: [
      "hebbal", "hebbala", "hebbal flyover", "esteem mall", "hebbal lake",
      "airport road flyover", "manyata junction", "hebbal bridge",
      "ಹೆಬ್ಬಾಳ", "ಹೆಬ್ಬಾಲ್", "ಎಸ್ಟೀಮ್ ಮಾಲ್"
    ],
    metroLine: "Blue Line (Upcoming Airport Line)",
    metroColor: "#0288D1",
    busHub: "Hebbal Flyover Junction",
    popularBuses: ["500D", "KIA-8", "502", "401K", "285"],
    landmarks: "Hebbal Flyover, Esteem Mall, Hebbal Lake Park",
    lat: 13.0358,
    lng: 77.5970,
    zone: "North"
  },
  {
    id: "yelahanka",
    name: "Yelahanka",
    kannadaName: "ಯಲಹಂಕ",
    aliases: [
      "yelahanka", "yelahanka nes", "yelahanka old town", "yelahanka satellite town",
      "nes office", "kogilu cross", "puttenahalli",
      "ಯಲಹಂಕ", "ಯಲಹಂಕ ಎನ್ಇಎಸ್", "ಉಪನಗರ"
    ],
    metroLine: "Blue Line (Airport Line Station)",
    metroColor: "#0288D1",
    busHub: "Yelahanka NES & Old Town Depot",
    popularBuses: ["285", "401K", "KIA-9", "280", "298M"],
    landmarks: "NES Office, Yelahanka Air Force Base, Rail Wheel Factory",
    lat: 13.1007,
    lng: 77.5963,
    zone: "North"
  },
  {
    id: "kengeri",
    name: "Kengeri",
    kannadaName: "ಕೆಂಗೇರಿ",
    aliases: [
      "kengeri", "kengeri satellite town", "kengeri bus stand", "kengeri metro",
      "mysore road terminal", "rajarajeshwari gate", "kengeri satellite",
      "ಕೆಂಗೇರಿ", "ಕೆಂಗೇರಿ ಉಪನಗರ", "ಮೈಸೂರು ರಸ್ತೆ"
    ],
    metroLine: "Purple Line",
    metroColor: "#7B1FA2",
    busHub: "Kengeri TTMC",
    popularBuses: ["222", "225", "401B", "MF-12", "501C"],
    landmarks: "Kengeri TTMC, Mysore Road Toll, Rajarajeshwari Temple",
    lat: 12.9081,
    lng: 77.4880,
    zone: "West"
  },
  {
    id: "banashankari",
    name: "Banashankari",
    kannadaName: "ಬನಶಂಕರಿ",
    aliases: [
      "banashankari", "bsk", "banashankari ttmc", "banashankari temple",
      "bsk 2nd stage", "kanakapura road", "banasankari",
      "ಬನಶಂಕರಿ", "ಬಿಎಸ್ಕೆ", "ಬನಶಂಕರಿ ದೇವಸ್ಥಾನ"
    ],
    metroLine: "Green Line",
    metroColor: "#2E7D32",
    busHub: "Banashankari TTMC",
    popularBuses: ["210", "215", "500A", "600F", "201G", "12"],
    landmarks: "Banashankari Amma Temple, Sangam Circle, TTMC complex",
    lat: 12.9155,
    lng: 77.5736,
    zone: "South"
  },
  {
    id: "marathahalli",
    name: "Marathahalli",
    kannadaName: "ಮಾರತ್‌ಹಳ್ಳಿ",
    aliases: [
      "marathahalli", "marathalli", "marathahalli bridge", "innovative multiplex",
      "kalamandir", "marathahalli market", "outer ring road bridge", "marathhalli",
      "ಮಾರತ್‌ಹಳ್ಳಿ", "ಮಾರತಹಳ್ಳಿ", "ಮಾರತ್ ಹಳ್ಳಿ", "ಬ್ರಿಡ್ಜ್"
    ],
    metroLine: "Blue Line (ORR Line Station)",
    metroColor: "#0288D1",
    busHub: "Marathahalli Bridge Junction",
    popularBuses: ["500D", "500CA", "335E", "MF-2", "V-500D"],
    landmarks: "Marathahalli Bridge, Brand Factory Outlet, Kalamandir",
    lat: 12.9569,
    lng: 77.7011,
    zone: "East"
  },
  {
    id: "mg_road",
    name: "MG Road",
    kannadaName: "ಎಂ ಜಿ ರಸ್ತೆ",
    aliases: [
      "mg road", "m g road", "mahatma gandhi road", "brigade road", "trinity",
      "church street", "utility building", "cauvery emporium", "mg",
      "ಎಂ ಜಿ ರಸ್ತೆ", "ಎಂ.ಜಿ. ರಸ್ತೆ", "ಬ್ರಿಗೇಡ್ ರಸ್ತೆ", "ಟ್ರಿನಿಟಿ"
    ],
    metroLine: "Purple Line & Pink Line (Interchange)",
    metroColor: "#7B1FA2",
    busHub: "MG Road / Shivajinagar Junction",
    popularBuses: ["335E", "G-4", "138", "144", "SBS-1K"],
    landmarks: "Brigade Road Corner, Church Street, Cauvery Arts",
    lat: 12.9756,
    lng: 77.6066,
    zone: "Central"
  },
  {
    id: "yeshwantpur",
    name: "Yeshwantpur",
    kannadaName: "ಯಶವಂತಪುರ",
    aliases: [
      "yeshwantpur", "yeshwanthpur", "yesvantpur", "railway station yeshwantpur",
      "apmc yard", "govardhan theatre", "peenya entry", "yeshwanthapur",
      "ಯಶವಂತಪುರ", "ಯಶವಂತಪುರ್", "ಎಪಿಎಂಸಿ"
    ],
    metroLine: "Green Line",
    metroColor: "#2E7D32",
    busHub: "Yeshwantpur TTMC",
    popularBuses: ["252", "401B", "500D", "258", "90"],
    landmarks: "Yeshwantpur Junction Railway Station, Govardhan Theatre, APMC",
    lat: 13.0238,
    lng: 77.5529,
    zone: "North-West"
  }
];

function pickBusRoute(origin, dest, isVajraAc = false) {
  let baseRoute;
  if (origin.id === "majestic" && dest.id === "whitefield") {
    baseRoute = "335E (Majestic - ITPL)";
  } else if (origin.id === "majestic" && dest.id === "electronic_city") {
    baseRoute = "356C (Majestic - E-City)";
  } else if (origin.id === "majestic" && dest.id === "jayanagar") {
    baseRoute = "215H (Majestic - Jayanagar 4th Block)";
  } else if (origin.id === "silk_board" || dest.id === "silk_board") {
    baseRoute = "500D (Silk Board - Hebbal ORR)";
  } else if (origin.id === "marathahalli" || dest.id === "marathahalli") {
    baseRoute = "500CA (Tin Factory - Silk Board)";
  } else if (origin.id === "indiranagar" && dest.id === "majestic") {
    baseRoute = "138 / 314A (Indiranagar - Majestic)";
  } else {
    baseRoute = `${origin.popularBuses[0] || "500D"} (Direct Link)`;
  }

  if (isVajraAc && !baseRoute.startsWith("V-")) {
    return `V-${baseRoute} · AC Volvo`;
  }
  return baseRoute;
}

// Calculate fare and optimal route between any two hubs
export function calculateRoute(originId, destId, preferredMode = null) {
  const origin = BANGALORE_HUBS.find(h => h.id === originId) || BANGALORE_HUBS[0];
  const dest = BANGALORE_HUBS.find(h => h.id === destId) || BANGALORE_HUBS[1];

  // Approximate geodesic distance in km
  const dLat = (dest.lat - origin.lat) * 111;
  const dLng = (dest.lng - origin.lng) * 111 * Math.cos((origin.lat * Math.PI) / 180);
  const distKm = Math.max(2, Math.round(Math.sqrt(dLat * dLat + dLng * dLng)));

  // Check if both are on operational Purple/Green metro network
  const purpleLineHubs = ["kengeri", "majestic", "mg_road", "indiranagar", "whitefield"];
  const greenLineHubs = ["banashankari", "jayanagar", "majestic", "malleshwaram", "yeshwantpur"];

  const bothPurple = purpleLineHubs.includes(origin.id) && purpleLineHubs.includes(dest.id);
  const bothGreen = greenLineHubs.includes(origin.id) && greenLineHubs.includes(dest.id);
  const metroInterchange =
    (purpleLineHubs.includes(origin.id) && greenLineHubs.includes(dest.id)) ||
    (greenLineHubs.includes(origin.id) && purpleLineHubs.includes(dest.id));

  const hasDirectMetro = bothPurple || bothGreen;
  const hasMetro = hasDirectMetro || metroInterchange;

  // Decide mode: respect explicit request when supported; fallback cleanly for non-Metro routes
  let chosenMode = "METRO";
  if (preferredMode === "BUS_AC") {
    chosenMode = "BUS_AC";
  } else if (preferredMode === "BUS" || !hasMetro) {
    chosenMode = "BUS";
  } else if (preferredMode === "METRO") {
    chosenMode = "METRO";
  } else {
    // Default: Bus on ORR corridors, Metro where rapid rail exists
    if (
      origin.id === "silk_board" || dest.id === "silk_board" ||
      origin.id === "koramangala" || dest.id === "koramangala" ||
      origin.id === "marathahalli" || dest.id === "marathahalli"
    ) {
      chosenMode = "BUS";
    } else {
      chosenMode = hasMetro ? "METRO" : "BUS";
    }
  }

  // Realistic Fare Calculation: ₹10 to ₹60 based on distance and mode
  let fare = 15;
  if (chosenMode === "METRO") {
    if (distKm <= 3) fare = 15;
    else if (distKm <= 7) fare = 25;
    else if (distKm <= 12) fare = 35;
    else if (distKm <= 18) fare = 45;
    else fare = 60;
  } else if (chosenMode === "BUS_AC") {
    if (distKm <= 3) fare = 20;
    else if (distKm <= 7) fare = 30;
    else if (distKm <= 14) fare = 40;
    else if (distKm <= 20) fare = 50;
    else fare = 60;
  } else {
    // BMTC Ordinary Bus fare
    if (distKm <= 3) fare = 10;
    else if (distKm <= 7) fare = 18;
    else if (distKm <= 14) fare = 25;
    else if (distKm <= 20) fare = 32;
    else fare = 40;
  }

  let lineOrBusNumber;
  let routeColor;
  let modeTitle;

  if (chosenMode === "METRO") {
    modeTitle = "Namma Metro";
    if (bothPurple) {
      lineOrBusNumber = "Purple Line (Chellaghatta - Whitefield)";
      routeColor = "#7B1FA2";
    } else if (bothGreen) {
      lineOrBusNumber = "Green Line (Silk Institute - Nagasandra)";
      routeColor = "#2E7D32";
    } else {
      lineOrBusNumber = "Purple ⇄ Green Line (Interchange @ Majestic)";
      routeColor = "#512DA8";
    }
  } else if (chosenMode === "BUS_AC") {
    modeTitle = "BMTC Vajra AC Volvo";
    lineOrBusNumber = pickBusRoute(origin, dest, true);
    routeColor = "#0369A1";
  } else {
    modeTitle = "BMTC Bus";
    lineOrBusNumber = pickBusRoute(origin, dest, false);
    routeColor = "#0288D1";
  }

  // Meaningful alternate mode (Metro when available, else AC Vajra <-> Ordinary Bus)
  let alternateMode;
  let alternateLabel;
  if (chosenMode === "METRO") {
    alternateMode = "BUS";
    alternateLabel = "BMTC Bus";
  } else if (hasMetro) {
    alternateMode = "METRO";
    alternateLabel = "Namma Metro";
  } else if (chosenMode === "BUS") {
    alternateMode = "BUS_AC";
    alternateLabel = "AC Vajra Bus";
  } else {
    alternateMode = "BUS";
    alternateLabel = "BMTC Bus";
  }

  const speedFactor = chosenMode === "METRO" ? 2.1 : chosenMode === "BUS_AC" ? 3.0 : 3.4;
  const durationMin = Math.max(12, Math.round(distKm * speedFactor));

  return {
    origin,
    dest,
    distKm,
    mode: chosenMode,
    modeTitle,
    lineOrBusNumber,
    routeColor,
    fare,
    durationMin,
    hasMetro,
    alternateMode,
    alternateLabel
  };
}

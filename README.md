<p align="center">
  <img src="https://img.shields.io/badge/🎙️_Namma_Voice_Ticket-Bangalore_Transit-7B1FA2?style=for-the-badge&labelColor=1B5E20" alt="Namma Voice Ticket" />
</p>

<h1 align="center">ನಮ್ಮ Voice Ticket</h1>
<h3 align="center">Voice-First Bangalore Transit Ticketing for BMTC Buses & Namma Metro</h3>

<p align="center">
  <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=white" alt="React" /></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white" alt="Vite" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Tests-43%2F43_Passing-16A34A?logo=checkmarx&logoColor=white" alt="Tests" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white" alt="Docker" /></a>
  <a href="#"><img src="https://img.shields.io/badge/A11y-Voice--First_High--Contrast-green?logo=accessibility&logoColor=white" alt="Accessibility" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Languages-6_Indian_Languages-FF6F00" alt="Languages" /></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
</p>

<p align="center">
  A voice-first mobile transit ticketing prototype built for Bangalore commuters who struggle with text-heavy apps — senior citizens, first-time smartphone users, daily-wage workers, and passengers navigating noisy bus stands or crowded metro stations.
</p>

---

## ✨ Why This Exists

Bangalore's public transit serves **55 lakh+ daily riders** across BMTC buses and Namma Metro. Standard ticketing apps assume good literacy, low noise, and English fluency. This prototype flips every assumption:

| Traditional App | Namma Voice Ticket |
|---|---|
| Multi-step forms & menus | **Zero typing**, single mic button |
| English-only text fields | **6 languages** + code-mixed speech (Kanglish, Hinglish) |
| Small buttons, tiny text | **64px+ touch targets**, 48pt fares, full-screen QR |
| Fails silently on errors | **Spoken + visual error recovery** in user's language |
| Requires constant internet | **Offline QR caching** for underground metro gates |

---

## 🎯 Target Users

- 👵 **Senior citizens (60+)** navigating unfamiliar metro stations
- 📱 **First-time smartphone users** who can't type in Kannada script
- 🔨 **Daily-wage workers** buying tickets in noisy bus stands
- 🌐 **Multilingual commuters** who naturally mix languages while speaking

---

## 🏗️ Architecture

```mermaid
stateDiagram-v2
    [*] --> IDLE_LISTEN : App Launch
    IDLE_LISTEN --> CONFIRM_ROUTE : Origin & Destination parsed
    IDLE_LISTEN --> DISAMBIGUATE : Ambiguous stop detected
    DISAMBIGUATE --> CONFIRM_ROUTE : User picks option
    CONFIRM_ROUTE --> PAYMENT_GATEWAY : "Yes" / "ಹೌದು"
    CONFIRM_ROUTE --> IDLE_LISTEN : "Change" / "ಬದಲಿಸಿ"
    PAYMENT_GATEWAY --> ACTIVE_QR_TICKET : Payment confirmed
    ACTIVE_QR_TICKET --> IDLE_LISTEN : Timer expires / Reset
```

### Project Structure

```
namma-voice-ticket/
├── src/
│   ├── App.jsx                        # Main state machine orchestrator
│   ├── main.jsx                       # React entry point
│   ├── index.css                      # Mobile-first responsive styles
│   ├── components/
│   │   ├── HeaderBar.jsx              # Language strip, Repeat, Start Over
│   │   ├── StateIdleListen.jsx        # Giant mic button, quick hub chips
│   │   ├── StateConfirmRoute.jsx      # Route/fare confirmation cards
│   │   ├── StateDisambiguate.jsx      # 2-card disambiguation + noise alert
│   │   ├── StatePayment.jsx           # 1-tap UPI payment options
│   │   └── StateActiveQRTicket.jsx    # Full-screen QR + countdown timer
│   ├── data/
│   │   └── transitData.js             # 15 Bangalore hubs, fares, routes
│   ├── types/
│   │   └── states.js                  # State machine + language definitions
│   └── utils/
│       ├── nlpParser.js               # Multilingual NLP, fuzzy matching
│       └── speechEngine.js            # Web Speech API wrapper + TTS
├── tests/
│   └── verify-prototype.js            # 35 automated tests
├── index.html                         # Kannada font, mobile viewport meta
├── vite.config.js                     # Vite + React plugin config
└── package.json
```

---

## 🗣️ Multilingual NLP Engine

The app natively understands **6 languages and code-mixed speech**:

| Language | Example Input | What Gets Parsed |
|---|---|---|
| **Kannada** | `ಜಯನಗರ ಇಂದ ಮಾರತಹಳ್ಳಿ` | Origin: Jayanagar → Dest: Marathahalli |
| **Kanglish** | `Majestic inda Electronic City ge one ticket kodi` | Origin: Majestic → Dest: E-City, 1 ticket |
| **Hinglish** | `Indiranagar metro station jana hai` | Dest: Indiranagar, Mode: Metro |
| **Tamil** | `Indiranagar-la irundhu Majestic poganum` | Origin: Indiranagar → Dest: Majestic |
| **Telugu** | `Indiranagar nunchi Majestic vellali` | Origin: Indiranagar → Dest: Majestic |
| **English** | `I am at Silk Board, want to go to Hebbal` | Origin: Silk Board → Dest: Hebbal |

### Colloquial Landmark Mapping
| What Commuters Say | What App Understands |
|---|---|
| "Kempegowda" / "City Railway Station" | → Majestic |
| "Corp" / "Corporation" | → Corporation Circle |
| "Sony World" / "Forum Mall" | → Koramangala |
| "ITPL" / "Hope Farm" | → Whitefield |
| "Silk Board Junction" / "ORR" | → Silk Board |
| "Mantri Square" / "CTR" | → Malleshwaram |

---

## 🚏 Pre-loaded Transit Hubs (15 Major Stations)

| # | Hub | Metro Line | Sample BMTC Routes | Fare Range |
|---|---|---|---|---|
| 1 | **Majestic** | Purple & Green Interchange | 500D, 335E, G-4 | ₹10–₹45 |
| 2 | **Indiranagar** | Purple Line | 314A, 335E, MF-1 | ₹15–₹50 |
| 3 | **Koramangala** | Yellow Line | G-3, 201G, 340E | ₹10–₹40 |
| 4 | **Whitefield** | Purple Line | 335E, 500D, MF-5 | ₹20–₹55 |
| 5 | **Electronic City** | Yellow Line | 356C, 600F | ₹20–₹60 |
| 6 | **Silk Board** | Yellow & Blue Interchange | 500D, 500A, 600F | ₹15–₹50 |
| 7 | **Jayanagar** | Green Line | 215H, 18, 365 | ₹10–₹35 |
| 8 | **Malleshwaram** | Green Line | 252, 276, 96 | ₹10–₹30 |
| 9 | **Hebbal** | Blue Line | 500D, KIA-8 | ₹15–₹45 |
| 10 | **Yelahanka** | Blue Line | 285, 401K | ₹15–₹45 |
| 11 | **Kengeri** | Purple Line | 222, 225, 401B | ₹15–₹50 |
| 12 | **Banashankari** | Green Line | 210, 215, 500A | ₹10–₹40 |
| 13 | **Marathahalli** | Blue Line | 500D, 335E | ₹15–₹45 |
| 14 | **MG Road** | Purple & Pink Line | 335E, G-4, 138 | ₹10–₹40 |
| 15 | **Yeshwantpur** | Green Line | 252, 401B, 500D | ₹10–₹45 |

---

## 🛡️ Edge Case Handling

### 🔊 High Background Noise
When the signal-to-noise ratio is too low, the app **does not fail silently**. It vibrates the phone, displays an animated ear-cupping icon, and speaks:
> *"It is a bit noisy here. Please bring the phone closer to your mouth and say your destination again."*

### 📍 Missing Origin (GPS Fallback)
If the user says only *"To Whitefield"* without specifying a starting point, the app auto-infers the nearest stop via GPS.

### ❓ Ambiguous Destinations
For stops with multiple hubs (e.g., Electronic City Phase 1 vs Phase 2), the app shows **exactly 2 large visual cards** with landmark descriptions and asks the user to tap or say "1" or "2". **Never asks to type.**

### 🎫 Multi-Passenger Tickets
Understands `"two tickets"`, `"eradu ticket"` (Kannada), `"3 tickets"` — defaults to 1 adult if unspecified.

### 📶 Offline QR Caching
Tickets are **cached in `localStorage` immediately** upon payment confirmation. Poor cellular reception inside underground metro stations or moving buses never blocks scanning.

---

## 🎨 Accessibility & Design Tokens

| Property | Specification |
|---|---|
| **Viewport** | Mobile-first, 390×844px target |
| **Body text** | ≥ 18px |
| **Headings** | ≥ 30px |
| **Fare display** | ≥ 48px bold |
| **Touch targets** | ≥ 64×64px |
| **Color contrast** | High-contrast cards, color-coded banners |
| **Haptic feedback** | Vibration on voice capture, errors, payment |
| **Audio feedback** | Every screen action has synchronized TTS |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v20.19+ or v22+ ([download](https://nodejs.org/))
- **npm** v9+
- *(Optional)* **Docker** & **Docker Compose**

### Run with Docker (One Command)

```bash
git clone https://github.com/Vamshi434Krishna/namma-voice-ticket.git
cd namma-voice-ticket
docker compose up --build
```

The container builds the Vite production bundle on `node:22-slim`, passes its built-in HTTP healthcheck, and serves on **http://localhost:5173** (`0.0.0.0:5173`).

### Installation (Local)

```bash
# Clone the repository
git clone https://github.com/Vamshi434Krishna/namma-voice-ticket.git
cd namma-voice-ticket

# Install dependencies
npm ci
```

### Run Development Server

```bash
npm run dev
```

Open **http://localhost:5173** on your phone or in a mobile-emulated browser. Microphone access is required for live voice input.

### Run Tests

```bash
npm test
```

Runs **43 automated assertions** covering:
- ✅ 15 Bangalore hub data integrity
- ✅ Kannada Unicode script & multi-stop postposition recognition
- ✅ Kanglish and Hinglish query parsing
- ✅ Multi-passenger ticket extraction (`eradu`, `two`, numeric)
- ✅ GPS fallback for missing origin + same-stop guard
- ✅ Ambiguous destination disambiguation
- ✅ Metro vs BMTC Ordinary vs BMTC AC Vajra route selection logic
- ✅ Fare range validation (₹10–₹60)
- ✅ Voice command detection (Yes/ಹೌದು, Change/ಬದಲಿಸಿ, Options 1/2)

### Build for Production

```bash
npm run build
```

Output: `dist/` directory

### Lint

```bash
npm run lint
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19.3 + Vite 8.4 |
| **Styling** | Custom CSS (mobile-first, high-contrast) |
| **Icons** | Lucide React |
| **QR Generation** | `qrcode` library |
| **Speech Recognition** | Web Speech API (SpeechRecognition) |
| **Text-to-Speech** | Web Speech API (SpeechSynthesis) |
| **State Management** | React useState + useRef (linear state machine) |
| **Offline Storage** | localStorage (QR ticket caching) |
| **Containerization** | Docker (`node:22-slim`) + Docker Compose |
| **Testing** | Custom Node.js test suite (43 assertions) |
| **Linting** | oxlint |

---

## 👥 Contributors

| Contributor | GitHub | Role |
|---|---|---|
| **Vamshi Krishna** | [@Vamshi434Krishna](https://github.com/Vamshi434Krishna) | Creator & Maintainer |
| **Y Vishnu Reddy** | [@YVR-1020](https://github.com/YVR-1020) | Collaborator & Contributor |

---

## 🔮 Future Roadmap

- [ ] **Production ASR**: Integrate Bhashini / Sarvam AI / Whisper-large-v3 for robust Indian multilingual recognition
- [ ] **Real UPI Integration**: Connect to actual PhonePe/GPay payment intents
- [ ] **Live BMTC/Metro Data**: Real-time bus tracking and metro schedule APIs
- [ ] **PWA + Service Worker**: Full offline capability with installable app
- [ ] **Expanded Coverage**: All 2,000+ BMTC routes and 72 metro stations
- [ ] **Accessibility Audit**: WCAG 2.1 AA compliance verification

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ for Bangalore's 55 lakh daily transit riders<br/>
  <strong>🚌 BMTC</strong> · <strong>🚇 Namma Metro</strong> · <strong>🎙️ Voice-First</strong>
</p>

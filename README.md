# Namma Voice Ticket (ನಮ್ಮ Voice Ticket)
### Voice-First Bangalore Transit Ticketing App for BMTC Buses and Namma Metro

[![React](https://img.shields.io/badge/React-19.3-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF.svg)](https://vitejs.dev/)
[![Bangalore Transit](https://img.shields.io/badge/Transit-BMTC%20%26%20Namma%20Metro-7B1FA2.svg)](https://english.bmrc.co.in/)
[![Accessibility](https://img.shields.io/badge/A11y-Voice--First%20High--Contrast-green.svg)](#)
[![Tests](https://img.shields.io/badge/Tests-29%20Passing-16A34A.svg)](#)

A voice-first mobile transit ticketing prototype designed specifically for Bangalore commuters who struggle with standard, text-heavy apps—including senior citizens, first-time smartphone users, daily-wage commuters, and passengers navigating noisy stations or moving buses.

---

## 🌟 Key Features & Innovations

### 1. Zero Typing, Voice-First Interface
- **60% Viewport Giant Pulse Mic Button**: Launches directly into a full-screen, high-contrast microphone button with rhythmic pulse animation and instant audio greeting.
- **Audio-Visual Synchronization**: Every action, confirmation, and error is spoken aloud in the commuter's language while displaying matching high-contrast cards and soundwaves.

### 2. Deep Multilingual & Code-Mixing (Kanglish / Hinglish)
- **Kannada First**: Native support for Bangalore Kannada, rural/Mandya/Mysuru accents, and regional phonology.
- **Code-Mixing NLP**: Natively parses code-mixed inputs:
  - *Kanglish*: `"Majestic inda Electronic City ge one ticket kodi"`
  - *Hinglish*: `"Indiranagar metro station jana hai"`
  - *Kannada*: `"Jayanagar 4th Block inda Marathahalli"`
  - *Tamil*: `"Indiranagar-la irundhu Majestic poganum"`
  - *Telugu*: `"Indiranagar nunchi Majestic vellali"`
  - *Indian English*: `"I am at Indiranagar, want to go to Majestic"`
- **Colloquial Bangalore Landmark Mapping**: Automatically matches colloquial stop names (`"Corp" -> Corporation Circle`, `"Kempegowda" -> Majestic`, `"Sony World" -> Koramangala`, `"ITPL" -> Whitefield`).

### 3. Strictly Linear 5-State Machine
```
[IDLE_LISTEN] ──▶ [CONFIRM_ROUTE] ──▶ [PAYMENT_GATEWAY] ──▶ [ACTIVE_QR_TICKET]
       │                 ▲
       ▼                 │
[DISAMBIGUATE_FALLBACK] ─┘
```
1. **`IDLE_LISTEN`**: Pulsing mic button, live soundwaves, GPS origin badge, quick sample phrase drawer.
2. **`CONFIRM_ROUTE`**: Bus vs. Metro icon, route number (e.g. Purple Line or BMTC 500D), bold **36pt+ ₹ fare**, and massive action buttons: **Yes / ಹೌದು** (Green Checkmark) and **Change / ಬದಲಿಸಿ** (Red Cross).
3. **`DISAMBIGUATE_FALLBACK`**: Resolves ambiguous locations (e.g., E-City Phase 1 vs 2) with max 2 large visual cards, or alerts user in noisy environments without ever asking them to type.
4. **`PAYMENT_GATEWAY`**: 1-Tap UPI intent (Google Pay, PhonePe, BHIM, Namma Transit Wallet) with zero passwords or CVVs.
5. **`ACTIVE_QR_TICKET`**: 100% simulated brightness lock, extra-large scannable QR code (occupies top 50%+ of viewport), live 15-minute countdown timer, offline local caching badge, and passenger count.

### 4. Resilient Edge Case & Error Handling
- **High Noise / Bus Engine VAD**: Aggressive noise detection simulation vibrates gently, shows an animated ear-cupping icon, and speaks: *"It is a bit noisy here. Please bring the phone closer to your mouth and say your destination again."*
- **Missing Origin Fallback**: If user only says `"To Whitefield"`, GPS automatically infers the current bus stop/metro station (e.g., Indiranagar).
- **Offline Underground Caching**: Tickets are cached locally in `localStorage` upon payment confirmation, ensuring instant scanning at underground metro AFC gates or moving BMTC buses without internet.
- **Top Bar Floating Controls**: Floating **Repeat / ಮತ್ತೆ ಹೇಳಿ** button always available to replay instructions, plus a **Start Over** reset button.

---

## 🚏 Pre-loaded Bangalore Transit Hubs (15 Major Hubs)
| Hub | Metro Line | Popular BMTC Routes | Key Colloquial Landmarks |
|---|---|---|---|
| **Majestic** | Purple & Green Line Interchange | 500D, 335E, 365, G-4, 201G | Kempegowda, City Railway Station |
| **Indiranagar** | Purple Line | 314A, 335E, MF-1 | 100ft Road, CMH Hospital |
| **Koramangala** | Yellow Line (Dairy Circle) | G-3, 201G, 340E | Sony World Signal, Forum Mall |
| **Whitefield** | Purple Line | 335E, 500D, MF-5 | ITPL Tech Park, Hope Farm Junction |
| **Electronic City** | Yellow Line | 356C, 600F, V-356Z | Phase 1 (Infy/Wipro) vs Phase 2 (TCS) |
| **Silk Board** | Yellow & Blue Line Interchange | 500D, 500A, 600F | Central Silk Board Junction, ORR |
| **Jayanagar** | Green Line | 215H, 18, 25, 365 | 4th Block Complex, South End Circle |
| **Malleshwaram** | Green Line (Sampige Rd) | 252, 276, 96 | Mantri Square, 8th & 18th Cross, CTR |
| **Hebbal** | Blue Line (Airport Link) | 500D, KIA-8, 502 | Hebbal Flyover, Esteem Mall |
| **Yelahanka** | Blue Line | 285, 401K, KIA-9 | NES Office, Satellite Town |
| **Kengeri** | Purple Line | 222, 225, 401B | Kengeri TTMC, Mysore Road Toll |
| **Banashankari**| Green Line | 210, 215, 500A, 600F | Banashankari Temple, TTMC |
| **Marathahalli** | Blue Line | 500D, 500CA, 335E | Marathahalli Bridge, Kalamandir |
| **MG Road** | Purple & Pink Line | 335E, G-4, 138 | Brigade Road, Trinity, Church Street |
| **Yeshwantpur** | Green Line | 252, 401B, 500D | Railway Station, APMC Yard |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
# Clone the repository
git clone https://github.com/Vamshi434Krishna/namma-voice-ticket.git

# Navigate into project directory
cd namma-voice-ticket

# Install dependencies
npm install
```

### Running the App Locally
```bash
# Start development server
npm run dev
```
Open `http://localhost:5173` in your browser.

### Running Automated Test Suite
```bash
npm test
```
Runs 29 automated tests verifying NLP parsing, Kanglish/Hinglish extraction, Bangalore hub matching, multi-passenger counts, GPS fallback, and fare logic.

### Building for Production
```bash
npm run build
```

---

## 🎨 Accessibility Design Tokens
- **Viewport Constraints**: Target 390x844px mobile viewport with responsive scaling.
- **Minimum Font Sizes**: Body >= 18px, Headings >= 30px, Fares >= 48px.
- **Touch Target Sizes**: All interactive buttons >= 64x64px.
- **Tactile Feedback**: Haptic vibration patterns on voice capture, errors, and payment.

---

## 📜 License
MIT License. Built for Bangalore Commuters with ❤️ for BMTC & Namma Metro.

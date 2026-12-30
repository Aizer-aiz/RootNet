# 🌱 RootNet — The Wood Wide Web Simulator

> **An interactive browser strategy game where you play as an underground mycorrhizal fungal network—connecting tree roots to share nutrients, transmit chemical pest warnings, and sustain a living forest.**

🔗 **Play Live Demo:** (https://earnest-melba-485c2f.netlify.app)
🏆 **Built for:** CrackleHacks 2026 (Theme: *Plants*)

---

## 🌿 Inspiration
In real forest ecosystems, trees do not grow in isolation—they are connected beneath the soil by the **"Wood Wide Web,"** a symbiotic mycorrhizal fungal network. Through these underground threads, older **Mother Trees** pump carbon and sugars to shaded **Saplings** and send chemical distress signals when bark beetles attack. **RootNet** turns this hidden botanical cooperation into a fast-paced, interactive strategy experience.

## 🎮 How to Play
* **Build Mycelium Bridges (`Left-Click & Drag`):** Connect underground root nodes using your limited Mycelium Carbon budget.
* **Feed Shaded Saplings:** Mother Trees (yellow nodes) automatically transfer green energy pulses to connected Saplings (green nodes) so they can mature into new Mother Trees.
* **Share Pest Immunity:** When a tree turns **RED** from a bark beetle attack, connect it to healthy neighbors to transmit golden distress signals that boost forest immunity.
* **Reclaim Resources (`Right-Click`):** Sever any mycelium link to recover 50% of its carbon cost.
* **Win Condition:** Nurture **6 Mother Trees** simultaneously before the forest collapses!

## 🛠️ Tech Stack & Architecture
Built from scratch with zero external dependencies for instant browser playback:
* **`index.html` & `style.css`:** Responsive forest-themed UI with live contextual ecological alerts and interactive onboarding cards.
* **`game.js`:** Custom 60 FPS HTML5 Canvas simulation engine featuring procedural root generation, graph-based resource distribution, dual-color particle flows, and dynamic ecosystem balancing.
* **`audio.js`:** Procedural sound synthesizer built with the **Web Audio API** (generates organic connection chimes, link severing tones, and pest warning alerts with zero external audio files).

## 🚀 Running Locally
1. Clone or download this repository:
   ```bash
   git clone https://github.com
   ```
2. Open `index.html` in any modern web browser.

---
*Created with 💚 for CrackleHacks 2026.*

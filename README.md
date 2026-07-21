<div align="center">

# 🎧 SPINDECK DJ

### *Next-Generation Web-Based Dual Deck DJ Console & Real-Time Audio Engine*

[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Enabled-FF5722?style=for-the-badge&logo=google-chrome&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

<br />

<img width="100%" alt="SpinDeck DJ Banner" src="docs/images/hero_banner.png" style="border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);" />

<br />

---

[Key Features](#-key-features) • [Tech Stack](#-tech-stack--architecture) • [Quick Start](#-quick-start--installation) • [How to Use](#-how-to-use-spindeck-dj) • [Project Structure](#-project-structure) • [Keyboard Shortcuts](#-keyboard-shortcuts)

---

</div>

<br />

## 🌟 Overview

**SpinDeck DJ** is a high-performance web DJ deck console that turns any web browser into an interactive, professional DJ booth. Powered by **React 19**, **Zustand**, and the high-fidelity **Web Audio API**, SpinDeck DJ provides ultra-low latency audio playback, real-time 3-band equalizer manipulation, dynamic vinyl scratching, automatic BPM sync, and seamless track streaming from local audio files as well as YouTube.

<br />

## ✨ Key Features

<table width="100%">
<tr>
<td width="50%" valign="top">
<h3>🎛️ Interactive Dual-Deck Console</h3>

* **Vinyl Scratching & Pitch Bend**: Drag and scratch the vinyl jog wheels with real-time audio rate modulation.
* **Dynamic Pitch Slider**: Precision pitch adjustments (`-10%` to `+10%`) for custom tempo blending.
* **Hot Cue & Playback Controls**: Dedicated Play, Pause, Cue set/return, and looping functions.
* **Dynamic Waveform Display**: Interactive audio scrubber with live seek position indicators.

<br />

<img src="docs/images/deck_showcase.png" alt="Dual Deck Interface Showcase" width="100%" style="border-radius: 8px;" />

</td>
<td width="50%" valign="top">
<h3>🎚️ Pro Audio Mixer & FX Engine</h3>

* **3-Band Equalizer**: Dedicated High, Mid, and Low frequency controls (`BiquadFilterNode` shaping) per deck.
* **Smooth Crossfader**: Ultra-smooth linear crossfading between Deck A and Deck B.
* **Master Spectrum Visualizer**: Live real-time audio spectrum analyzer outputting 60FPS visuals.
* **Live Mic Overlay**: Quick toggle microphone input channel for live announcements.

<br />

<img src="docs/images/mixer_visualizer.png" alt="Mixer and Visualizer" width="100%" style="border-radius: 8px;" />

</td>
</tr>
</table>

<br />

### 🎵 Multi-Source Audio Engine

| Feature | Description | Support Status |
| :--- | :--- | :---: |
| **Local Audio Files** | Drag & drop or select local `.mp3`, `.wav`, and `.flac` files with ID3 tag parsing | ✅ Available |
| **YouTube Audio Stream** | Integrated YouTube search & low-latency proxy streaming engine | ✅ Available |
| **BPM Auto-Sync** | One-click automatic BPM matching and tempo alignment across decks | ✅ Available |
| **Stems & FX Pads** | Sound triggers, hot pads, and stem isolation modes | ⚡ In Development |

<br />

---

## 🛠️ Tech Stack & Architecture

### Frontend & UI Architecture
* **Framework**: React 19 with TypeScript
* **Build Engine**: Vite 6
* **State Management**: Zustand
* **Styling & Theme**: Tailwind CSS + Custom DJ Dark Mode Theme
* **Icons & Vector Elements**: Lucide React + Material Symbols

### Web Audio API Signal Graph

SpinDeck DJ constructs a dedicated, non-blocking Web Audio API node graph for each active deck to guarantee studio-quality audio rendering:

```
[ AudioBufferSourceNode / HTMLAudioElement ] ──▶ [ Deck Gain Node ]
                                                         │
                                                         ▼
                                          [ BiquadFilter (High Shelf) ]
                                                         │
                                                         ▼
                                          [ BiquadFilter (Mid Peaking) ]
                                                         │
                                                         ▼
                                          [ BiquadFilter (Low Shelf) ]
                                                         │
                                                         ▼
                                          [ Crossfader Linear Gain ]
                                                         │
                                                         ▼
                                        [ Master Analyser / Spectrum ]
                                                         │
                                                         ▼
                                              [ AudioDestinationNode ]
```

<br />

---

## 📁 Project Structure

```
spindeck-dj/
├── 📂 docs/
│   └── 📂 images/            # Showcase images & header banners
├── 📂 public/              # Static assets & favicon resources
├── 📂 server/              # Express backend proxy for YouTube audio
│   ├── index.js         # Backend audio stream & search endpoints
│   └── package.json     # Backend server dependencies
├── 📂 src/
│   ├── 📂 audio/           # Web Audio API Engine Singleton & Deck Nodes
│   ├── 📂 components/      # React UI Components (Decks, Mixer, Library)
│   ├── 📂 store/          # Zustand global state management
│   ├── 📂 styles/         # Global CSS styles & animations
│   ├── App.tsx          # Main Layout Router & Navigation
│   └── types.ts         # TypeScript definitions
├── package.json         # Frontend configuration & dependencies
├── tailwind.config.js   # DJ Theme color palette setup
└── README.md            # SpinDeck DJ Documentation
```

<br />

---

## 🚀 Quick Start & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.0 or higher)
* `npm` or `yarn`

### 1. Clone the Repository
```bash
git clone https://github.com/Ajay-Das-k/spindeck-dj.git
cd spindeck-dj
```

### 2. Install Dependencies
```bash
# Install Frontend Dependencies
npm install

# Install Backend Proxy Server Dependencies
cd server
npm install
cd ..
```

<br />

## 🏃 Running the Application

Launch both the backend proxy server and the frontend dev server for full YouTube streaming capabilities:

#### Step 1: Start YouTube Proxy Server (Port 3001)
```bash
cd server
node index.js
```
> *Output: `Proxy server running on http://localhost:3001`*

#### Step 2: Start Frontend Application (Port 5173)
In a new terminal tab at the root directory:
```bash
npm run dev
```

#### Step 3: Open in Browser
Open **`http://localhost:5173`** in your browser (Google Chrome or Brave recommended for optimal Web Audio performance).

<br />

---

## 🎹 Keyboard Shortcuts

| Key Shortcut | Action |
| :--- | :--- |
| <kbd>Space</kbd> | Play / Pause Deck A |
| <kbd>Shift</kbd> + <kbd>Space</kbd> | Play / Pause Deck B |
| <kbd>C</kbd> | Set / Jump to Cue Point Deck A |
| <kbd>V</kbd> | Set / Jump to Cue Point Deck B |
| <kbd>S</kbd> | Trigger Tempo SYNC on Deck A |
| <kbd>D</kbd> | Trigger Tempo SYNC on Deck B |
| <kbd>←</kbd> / <kbd>→</kbd> | Nudge Crossfader Left / Right |

<br />

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

<br />

<div align="center">
  <sub>Built with ❤️ for music creators, DJs, and web audio enthusiasts worldwide.</sub>
</div>

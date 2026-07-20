<div align="center">

# 🎧 SpinDeck DJ

**Next-Generation Web-Based Dual Deck DJ Console & Audio Engine**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Enabled-FF5722?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![License](https://img.shields.io/badge/License-MIT-green.style=for-the-badge)](#license)

<br />

<img width="1200" height="475" alt="SpinDeck DJ Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

</div>

---

## 🌟 Overview

**SpinDeck DJ** is a feature-rich, high-performance web DJ deck console that turns your browser into a full-fledged DJ booth. Powered by **React 19**, **Zustand**, and the native **Web Audio API**, SpinDeck DJ provides ultra-low latency audio playback, real-time equalizer manipulation, interactive vinyl scratching, beat-matching sync, and seamless track streaming from both local files and YouTube.

---

## ✨ Key Features

### 🎛️ Dual-Deck System (Deck A & Deck B)
- **Independent Deck Controls**: Full Play/Pause, Cue point marker, and precision Pitch/Tempo slider adjustment (`-10%` to `+10%`).
- **Interactive Vinyl Jog Wheel**: Real-time vinyl scratching and pitch-bending via Web Audio playback rate manipulation.
- **Dynamic Waveform Display**: Visual audio waveforms for precise track scrubbing, position tracking, and cue setting.
- **Track Artwork & Metadata**: Automatic extraction and rendering of cover art, title, artist, duration, and BPM.

### 🎚️ Pro DJ Mixer & Signal Processing
- **3-Band Hardware EQ**: Dedicated High, Mid, and Low frequency control (`BiquadFilterNode` shelf/peaking filters) per channel.
- **Channel Volume Faders**: Precise gain controls to balance Deck A and Deck B input levels.
- **Smooth Crossfader**: Smooth linear crossfading between Deck A (-1) and Deck B (+1).
- **Master Audio Visualizer**: Live real-time audio spectrum analyzer connected directly to the master output graph.

### ⚡ Automated Tempo Sync (BPM Sync)
- **One-Click Beatmatching**: Automatically calculates and adjusts pitch scaling on the active deck to match the target deck's effective BPM seamlessly.

### 🎵 Dual Music Source Support
- **Local File Uploads**: Drag and drop or select local `.mp3`, `.wav`, and `.flac` files. Instant ID3 tag parsing using `music-metadata`.
- **YouTube Streaming & Search**: Built-in YouTube search engine powered by an Express proxy server with low-latency audio stream extraction.

### 🎙️ Studio Control & Recording
- **Microphone Overlay Quick-Action**: Mic input toggle button for live MCing and announcements.
- **Session Master Navigation**: Quick switching between **Mixer**, **Track Library**, **FX/Pads**, and **Stems** views.
- **Responsive Dark-Mode Console**: Designed with a sleek, studio-grade dark UI that scales seamlessly across desktop monitors and mobile devices.

---

## 🛠️ Tech Stack & Architecture

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **State Management**: Zustand
- **Styling**: Tailwind CSS + PostCSS
- **Icons**: Lucide React + Material Symbols

### Audio Processing Graph
SpinDeck DJ builds a custom non-blocking Web Audio API node graph for each deck:
```
[ AudioBufferSourceNode ] 
          │
          ▼
   [ BiquadFilter (High Shelf) ] ──▶ [ BiquadFilter (Mid Peaking) ] ──▶ [ BiquadFilter (Low Shelf) ]
                                                                                   │
                                                                                   ▼
                                                                        [ GainNode (Deck Vol) ]
                                                                                   │
                                                                                   ▼
                                                                       [ Master Gain / Analyser ]
                                                                                   │
                                                                                   ▼
                                                                       [ AudioDestinationNode ]
```

### Backend Proxy (YouTube Streaming)
- **Server**: Express.js
- **Audio Streamer**: `@distube/ytdl-core`
- **YouTube Search**: `yt-search`

---

## 📁 Project Structure

```
spindeck-dj/
├── public/                 # Static assets & public resources
├── server/                 # Express backend proxy for YouTube audio
│   ├── index.js            # Express server (Search & Stream endpoints)
│   └── package.json        # Backend dependencies
├── src/
│   ├── audio/              # Core Web Audio API Engine
│   │   ├── AudioEngine.ts  # Singleton AudioContext manager & master routing
│   │   └── DeckNode.ts     # Individual deck AudioGraph (Source, EQ, Pitch, Gain)
│   ├── components/         # React UI Components
│   │   ├── deck/           # Deck A/B controls, JogWheel, WaveformScrubber
│   │   ├── library/        # TrackLoaderModal (Local & YouTube track import)
│   │   ├── mixer/          # Mixer channel faders, 3-Band EQ, Crossfader
│   │   └── ui/             # Master Waveform visualizer & shared UI
│   ├── store/              # Zustand global application state
│   │   └── index.ts        # App state, deck loading, volume, crossfader & sync logic
│   ├── styles/             # Global CSS and custom styles
│   ├── App.tsx             # Root Layout & Main Navigation
│   ├── index.tsx           # React entrypoint
│   └── types.ts            # TypeScript interfaces (Track, DeckState, LoopState)
├── package.json            # Frontend project configuration
├── tailwind.config.js      # Custom DJ theme color palette & utilities
├── vite.config.ts          # Vite bundler setup
└── README.md               # Project documentation
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or higher)
- `npm` or `yarn`

### 1. Clone the Repository
```bash
git clone https://github.com/Ajay-Das-k/spindeck-dj.git
cd spindeck-dj
```

### 2. Install Dependencies

**Frontend Dependencies:**
```bash
npm install
```

**Backend Proxy Dependencies:**
```bash
cd server
npm install
cd ..
```

---

## 🏃 Running the Application

To run SpinDeck DJ with full YouTube search and streaming support, launch both the backend proxy server and the frontend dev server:

### Step 1: Start the Backend Proxy Server (Port 3001)
```bash
cd server
node index.js
```
*Output: `Proxy server running on http://localhost:3001`*

### Step 2: Start the Frontend App (Port 5173)
In a new terminal window at the project root:
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to **`http://localhost:5173`** in Chrome, Edge, or Safari.

---

## 🎧 How to Use SpinDeck DJ

1. **Load a Track into Deck A or Deck B**:
   - Click **"Load Track"** on Deck A or Deck B.
   - Choose **Local File** to select an MP3/WAV file from your computer, OR choose **YouTube** to search and load any track directly.
2. **Play & Scratch**:
   - Hit **PLAY** or use **CUE** to preview.
   - Click and drag the interactive **Vinyl Jog Wheel** to scratch in real time.
3. **Mix & EQ**:
   - Adjust **HI**, **MID**, and **LOW** knobs to carve frequencies out of the mix.
   - Use the **Crossfader** at the center of the console to transition smoothly between Deck A and Deck B.
4. **BPM Sync**:
   - Click the **SYNC** button on either deck to automatically lock its pitch and match the effective BPM of the playing track.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with ❤️ for music creators & DJs worldwide.</sub>
</div>

import { DeckNode } from './DeckNode';
import { DeckSide } from '../types';

class AudioEngine {
    context: AudioContext | null = null;
    deckA: DeckNode | null = null;
    deckB: DeckNode | null = null;
    masterGain: GainNode | null = null;
    analyser: AnalyserNode | null = null;
    initialized: boolean = false;

    // Singleton instance
    private static instance: AudioEngine;

    private constructor() { }

    static getInstance(): AudioEngine {
        if (!AudioEngine.instance) {
            AudioEngine.instance = new AudioEngine();
        }
        return AudioEngine.instance;
    }

    initialize() {
        if (this.initialized) return;

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.context = new AudioContextClass();

        // Master Output
        this.masterGain = this.context.createGain();

        // Analyser for Visuals
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 256;

        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.context.destination);

        // Initialize Decks
        this.deckA = new DeckNode(this.context, this.masterGain);
        this.deckB = new DeckNode(this.context, this.masterGain);

        this.initialized = true;
        console.log('Audio Engine Initialized');

        // Resume context if suspended (browser autoplay policy)
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
    }

    getDeck(side: DeckSide): DeckNode | null {
        if (!this.initialized) return null;
        return side === 'A' ? this.deckA : this.deckB;
    }

    setMasterVolume(value: number) {
        if (!this.masterGain || !this.context) return;
        this.masterGain.gain.setTargetAtTime(value, this.context.currentTime, 0.05);
    }

    async loadTrack(side: DeckSide, url: string) {
        // Ensure context is running (must be done on user gesture)
        this.initialize();

        const deck = this.getDeck(side);
        if (!deck || !this.context) return;

        try {
            console.log(`Loading track for Deck ${side}: ${url}`);

            // Determine if it's a YouTube stream or local/direct file
            let fetchUrl = url;
            if (url.includes('youtube.com') || url.includes('youtu.be')) {
                // Use our proxy
                fetchUrl = `http://localhost:3001/stream?url=${encodeURIComponent(url)}`;
            }

            const response = await fetch(fetchUrl);

            if (!response.ok) {
                const errorText = await response.text(); // Try to get error message from JSON
                throw new Error(`Stream Error (${response.status}): ${errorText || response.statusText}`);
            }

            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.context.decodeAudioData(arrayBuffer);

            deck.loadBuffer(audioBuffer);
            console.log(`Track loaded for Deck ${side}`);
        } catch (error) {
            console.error('Failed to load track:', error);
            throw error;
        }
    }
}

export const audioEngine = AudioEngine.getInstance();

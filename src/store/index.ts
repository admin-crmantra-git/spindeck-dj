import { create } from 'zustand';
import { DeckSide, DeckState, Track, TrackSource } from '../types';

interface AppState {
    deckA: DeckState;
    deckB: DeckState;
    masterVolume: number;
    crossfader: number; // -1 (A) to 1 (B)
    activeDeck: DeckSide;

    // Actions
    loadTrack: (side: DeckSide, track: Track) => void;
    playPause: (side: DeckSide) => void;
    setVolume: (side: DeckSide, val: number) => void;
    setPitch: (side: DeckSide, val: number) => void;
    setCrossfader: (val: number) => void;
    setEq: (side: DeckSide, band: 'low' | 'mid' | 'high', val: number) => void;
    syncDeck: (side: DeckSide) => void;
}

const INITIAL_DECK: DeckState = {
    playing: false,
    cue: false,
    volume: 100,
    pitch: 0,
    track: null,
    position: 0,
    eq: { high: 50, mid: 50, low: 50 },
    loop: { active: false, length: 0, inPoint: null, outPoint: null },
    loading: false,
};

export const useStore = create<AppState>((set) => ({
    deckA: { ...INITIAL_DECK },
    deckB: { ...INITIAL_DECK },
    masterVolume: 100,
    crossfader: 0,
    activeDeck: 'A',

    loadTrack: (side, track) => set((state) => ({
        [side === 'A' ? 'deckA' : 'deckB']: {
            ...state[side === 'A' ? 'deckA' : 'deckB'],
            track: track,
            playing: false,
            position: 0,
            loading: false
        }
    })),

    playPause: (side) => set((state) => {
        const key = side === 'A' ? 'deckA' : 'deckB';
        return {
            [key]: { ...state[key], playing: !state[key].playing }
        };
    }),

    setVolume: (side, val) => set((state) => ({
        [side === 'A' ? 'deckA' : 'deckB']: {
            ...state[side === 'A' ? 'deckA' : 'deckB'],
            volume: val
        }
    })),

    setPitch: (side, val) => set((state) => ({
        [side === 'A' ? 'deckA' : 'deckB']: {
            ...state[side === 'A' ? 'deckA' : 'deckB'],
            pitch: val
        }
    })),

    setCrossfader: (val) => set({ crossfader: val }),

    setEq: (side, band, val) => set((state) => {
        const key = side === 'A' ? 'deckA' : 'deckB';
        return {
            [key]: {
                ...state[key],
                eq: { ...state[key].eq, [band]: val }
            }
        };
    }),

    syncDeck: (side) => set((state) => {
        const myKey = side === 'A' ? 'deckA' : 'deckB';
        const targetKey = side === 'A' ? 'deckB' : 'deckA';
        const myState = state[myKey];
        const targetState = state[targetKey];

        if (!myState.track || !targetState.track) return {};

        // Calculate Target Effective BPM
        const targetBpm = targetState.track.bpm * (1 + targetState.pitch / 100);

        // Calculate Required Pitch for My Deck
        // myBpm * (1 + p/100) = targetBpm
        // (1 + p/100) = targetBpm / myBpm
        // p/100 = (targetBpm / myBpm) - 1
        // p = ((targetBpm / myBpm) - 1) * 100
        const requiredPitch = ((targetBpm / myState.track.bpm) - 1) * 100;

        return {
            [myKey]: { ...myState, pitch: requiredPitch }
        };
    })
}));

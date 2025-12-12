export type TrackSource = 'local' | 'youtube';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // in seconds
  bpm: number;
  cover?: string;
  source: TrackSource;
  url: string; // Blob URL or YouTube ID
}

export type DeckSide = 'A' | 'B';

export interface LoopState {
  active: boolean;
  length: number; // 1, 2, 4, 8, etc.
  inPoint: number | null;
  outPoint: number | null;
}

export interface DeckState {
  playing: boolean;
  cue: boolean;
  volume: number;
  pitch: number;
  track: Track | null;
  position: number; // Current playback time in seconds
  eq: {
    high: number;
    mid: number;
    low: number;
  };
  loop: LoopState;
  loading: boolean;
}

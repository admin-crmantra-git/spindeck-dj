import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { DeckSide, DeckState, Track } from '../../types';
import { useStore } from '../../store';
import { audioEngine } from '../../audio/AudioEngine';
import { JogWheel } from './JogWheel';
import { WaveformScrubber } from './WaveformScrubber';
import { PlayButton, CueButton, PitchFader } from './Controls';
import { TrackLoaderModal } from '../library/TrackLoaderModal';

interface DeckProps {
    side: DeckSide;
}

export const Deck: React.FC<DeckProps> = ({ side }) => {
    // Select state from store
    const state = useStore(state => side === 'A' ? state.deckA : state.deckB);
    const loadTrackStore = useStore(state => state.loadTrack);
    const playPauseStore = useStore(state => state.playPause);
    const setPitch = useStore(state => state.setPitch);
    const syncDeck = useStore(state => state.syncDeck);

    const [isLoaderOpen, setIsLoaderOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    const [isScratching, setIsScratching] = useState(false);
    const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);

    const accentText = side === 'A' ? 'text-primary' : 'text-neon-blue';
    const accentBg = side === 'A' ? 'bg-primary/10 border-primary/20' : 'bg-neon-blue/10 border-neon-blue/20';

    // Calculate effective BPM
    const effectiveBpm = state.track ? state.track.bpm * (1 + state.pitch / 100) : 0;

    // Time Formatter
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Sync Playback State with Audio Engine
    React.useEffect(() => {
        const deckNode = audioEngine.getDeck(side);
        if (deckNode) {
            // Listen for natural end
            deckNode.setOnEnded(() => {
                if (state.playing) playPauseStore(side);
            });

            // Sync only if not scratching (scratching takes over control)
            if (!isScratching) {
                if (state.playing && !deckNode.isPlaying) {
                    deckNode.play();
                } else if (!state.playing && deckNode.isPlaying) {
                    deckNode.pause();
                }
            }
        }
    }, [state.playing, side, playPauseStore, isScratching]);

    // Update Time Loop
    React.useEffect(() => {
        let rafId: number;
        const updateTime = () => {
            const deckNode = audioEngine.getDeck(side);
            // Update time if playing OR scratching
            if (deckNode && (state.playing || isScratching)) {
                setCurrentTime(deckNode.getCurrentTime());
                rafId = requestAnimationFrame(updateTime);
            }
        };

        if (state.playing || isScratching) {
            updateTime();
        } else {
            const deckNode = audioEngine.getDeck(side);
            if (deckNode) setCurrentTime(deckNode.getCurrentTime());
        }

        return () => cancelAnimationFrame(rafId);
    }, [state.playing, side, isScratching]);

    // Sync Pitch
    React.useEffect(() => {
        const deckNode = audioEngine.getDeck(side);
        if (deckNode) {
            // Convert +/- 50 to rate (0.5 to 1.5)
            const rate = 1 + (state.pitch / 100);
            deckNode.setPlaybackRate(rate);
        }
    }, [state.pitch, side]);

    const handleTrackLoad = async (track: Track) => {
        setIsLoading(true);
        try {
            await audioEngine.loadTrack(side, track.url);

            // Get buffer reference for waveform
            const deck = audioEngine.getDeck(side);
            if (deck && deck.buffer) {
                setAudioBuffer(deck.buffer);
            }

            loadTrackStore(side, track);
            setCurrentTime(0);
        } catch (error) {
            console.error('Failed to load track in engine:', error);
            alert('Failed to load audio. See console for details.');
        } finally {
            setIsLoading(false);
        }
    };

    const togglePlay = () => {
        if (!state.track) return;
        audioEngine.initialize();
        playPauseStore(side);
    };

    return (
        <>
            <div className="glass-panel rounded-2xl p-3 relative overflow-hidden transition-all duration-300 group">

                {/* Loading Overlay */}
                {isLoading && (
                    <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center backdrop-blur-sm">
                        <div className="flex flex-col items-center gap-2">
                            <div className={`size-8 border-4 border-t-transparent ${side === 'A' ? 'border-primary' : 'border-neon-blue'} rounded-full animate-spin`}></div>
                            <span className="text-white text-xs font-bold tracking-wider">LOADING</span>
                        </div>
                    </div>
                )}

                {/* Track Info Header */}
                <div className="flex justify-between items-start mb-3 px-1 relative">
                    <div className="overflow-hidden pr-4 flex-1">
                        {state.track ? (
                            <>
                                <h2 className="text-white font-bold text-base truncate font-display">{state.track.title}</h2>
                                <p className="text-gray-400 text-xs truncate">{state.track.artist}</p>
                            </>
                        ) : (
                            <div className="flex flex-col gap-1">
                                <div className="h-5 w-32 bg-white/5 rounded animate-pulse" />
                                <div className="h-3 w-20 bg-white/5 rounded animate-pulse" />
                            </div>
                        )}
                    </div>

                    <div className="text-right shrink-0 pr-10">
                        {state.track ? (
                            <>
                                <span className="block text-white font-mono text-sm tracking-tighter">
                                    {formatTime(currentTime)} / {formatTime(state.track.duration)}
                                </span>
                                <span className="block text-gray-500 text-[10px]">
                                    {effectiveBpm.toFixed(1)} BPM
                                </span>
                            </>
                        ) : (
                            <span className="text-gray-600 text-xs">--:--</span>
                        )}
                    </div>

                    <button
                        onClick={() => setIsLoaderOpen(true)}
                        className={`absolute -top-1 -right-1 size-8 rounded-bl-xl flex items-center justify-center ${side === 'A' ? 'bg-primary text-black' : 'bg-neon-blue text-black'} hover:scale-110 active:scale-95 transition-transform shadow-lg z-10`}
                    >
                        <Plus size={18} strokeWidth={3} />
                    </button>
                </div>

                {/* Waveform Scrubber */}
                <div className="mb-4">
                    <WaveformScrubber
                        buffer={audioBuffer}
                        currentTime={currentTime}
                        duration={state.track ? state.track.duration : 0}
                        color={side === 'A' ? '#00E5FF' : '#FF2E63'} // Cyan/Red split
                        onSeek={(time) => {
                            const deck = audioEngine.getDeck(side);
                            if (deck) deck.seek(time);
                            setCurrentTime(time);
                        }}
                        side={side === 'A' ? 'left' : 'right'}
                    />
                </div>

                {/* Controls Layout */}
                <div className="flex gap-2 sm:gap-4 items-center justify-between">

                    <div className="shrink-0">
                        {side === 'A' ? (
                            <PitchFader
                                side="left"
                                value={state.pitch}
                                onChange={(val) => setPitch(side, val)}
                            />
                        ) : (
                            <div className="flex flex-col gap-3 items-center w-14">
                                <PlayButton playing={state.playing} color="neon-blue" onClick={togglePlay} />
                                <CueButton onClick={() => { }} />
                            </div>
                        )}
                    </div>

                    {/* Center: Jog Wheel */}
                    <JogWheel
                        side={side}
                        track={state.track}
                        playing={state.playing && !!state.track}
                        onScratchStart={() => {
                            const deck = audioEngine.getDeck(side);
                            if (deck) {
                                setIsScratching(true);
                                if (!deck.isPlaying) deck.play();
                                deck.setPlaybackRate(0); // Hold
                            }
                        }}
                        onScratchMove={(delta) => {
                            const deck = audioEngine.getDeck(side);
                            if (deck) {
                                // Sensitivity tuning
                                deck.setPlaybackRate(delta * 0.08);
                            }
                        }}
                        onScratchEnd={() => {
                            const deck = audioEngine.getDeck(side);
                            if (deck) {
                                const rate = 1 + (state.pitch / 100);
                                deck.setPlaybackRate(rate);

                                if (!state.playing) {
                                    deck.pause();
                                }
                                setIsScratching(false);
                            }
                        }}
                    />

                    <div className="shrink-0">
                        {side === 'A' ? (
                            <div className="flex flex-col gap-3 items-center w-14">
                                <PlayButton playing={state.playing} color="primary" onClick={togglePlay} />
                                <CueButton onClick={() => { }} />
                            </div>
                        ) : (
                            <PitchFader
                                side="right"
                                value={state.pitch}
                                onChange={(val) => setPitch(side, val)}
                            />
                        )}
                    </div>
                </div>

                {/* Deck Utilities */}
                <div className="flex justify-between items-center mt-4 px-2">
                    <div className="flex gap-2">
                        <button className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-gray-300 border border-white/5 transition-colors">
                            LOOP {side === 'A' ? '4' : '8'}
                        </button>
                        <button className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-bold text-gray-300 border border-white/5 transition-colors">
                            FX {side === 'A' ? '1' : '2'}
                        </button>
                    </div>
                    <button
                        onClick={() => syncDeck(side)}
                        className={`text-[10px] font-mono ${accentText} ${accentBg} px-2 py-0.5 rounded border active:scale-95 transition-transform hover:bg-white/10`}
                    >
                        SYNC
                    </button>
                </div>
            </div>

            <TrackLoaderModal
                isOpen={isLoaderOpen}
                onClose={() => setIsLoaderOpen(false)}
                onLoadTrack={handleTrackLoad}
            />
        </>
    );
};

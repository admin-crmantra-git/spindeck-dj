import React, { useRef, useState, useEffect } from 'react';
import { motion, useAnimation, PanInfo } from 'framer-motion';
import { DeckSide, Track } from '../../types';

interface JogWheelProps {
  side: DeckSide;
  track: Track | null;
  playing: boolean;
  onScratchStart?: () => void;
  onScratchEnd?: () => void;
  onScratchMove?: (delta: number) => void;
}

export const JogWheel: React.FC<JogWheelProps> = ({ side, track, playing, onScratchStart, onScratchEnd, onScratchMove }) => {
  const controls = useAnimation();
  const rotationRef = useRef(0);
  const [isScratching, setIsScratching] = useState(false);

  const accentColor = side === 'A' ? 'border-primary/40' : 'border-neon-blue/40';
  const indicatorColor = side === 'A' ? 'bg-primary shadow-[0_0_8px_rgba(249,245,6,1)]' : 'bg-neon-blue shadow-[0_0_8px_rgba(0,240,255,1)]';

  // Passive Spin Effect
  useEffect(() => {
    let animationFrame: number;
    const spin = () => {
      if (playing && !isScratching) {
        rotationRef.current = (rotationRef.current + 1) % 360; // 1 degree per frame ~ 100RPM visually
        controls.set({ rotate: rotationRef.current });
        animationFrame = requestAnimationFrame(spin);
      }
    };

    if (playing && !isScratching) {
      animationFrame = requestAnimationFrame(spin);
    }

    return () => cancelAnimationFrame(animationFrame);
  }, [playing, isScratching, controls]);

  const handlePanStart = () => {
    setIsScratching(true);
    if (onScratchStart) onScratchStart();
  };

  const handlePan = (event: PointerEvent, info: PanInfo) => {
    // Simple scratch logic: Y-axis movement maps to rotation
    // A real implementation would use angular calculation based on center point
    const delta = info.delta.y * -1.5;
    rotationRef.current += delta;
    controls.set({ rotate: rotationRef.current });
    if (onScratchMove) onScratchMove(delta);
  };

  const handlePanEnd = () => {
    setIsScratching(false);
    if (onScratchEnd) onScratchEnd();

    // Inertia could be added here
    if (playing) {
      // Resume spin naturally
    }
  };

  return (
    <div className="flex-1 flex justify-center py-2 relative">
      <motion.div
        className="size-48 lg:size-64 rounded-full bg-[#1C1C1E] border-4 border-[#2C2C2E] relative flex items-center justify-center jog-wheel-shadow cursor-grab active:cursor-grabbing overflow-hidden touch-none"
        onPanStart={handlePanStart}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        whileTap={{ scale: 0.98 }}
      >

        {/* Platter Assembly (Rotates) */}
        <motion.div
          className="w-full h-full relative flex items-center justify-center"
          animate={controls}
          style={{ rotate: rotationRef.current }}
        >
          {/* Inner Ring */}
          <div className={`absolute inset-0 rounded-full border-2 ${accentColor} border-dashed opacity-50`}></div>

          {/* Album Art Container */}
          <div className="size-32 lg:size-44 rounded-full overflow-hidden bg-gray-800 relative z-0 ring-4 ring-black/50">
            {track?.cover ? (
              <img
                src={track.cover}
                alt={track.album || 'Album Art'}
                className="w-full h-full object-cover opacity-90"
                draggable={false}
              />
            ) : (
              <div className="w-full h-full bg-[#111] flex items-center justify-center">
                <div className="size-8 rounded-full border-2 border-white/10" />
              </div>
            )}
            {/* Vinyl Shine */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
            <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] pointer-events-none"></div>
          </div>

          {/* Position Marker */}
          <div className={`absolute top-4 left-1/2 -translate-x-1/2 w-2 h-4 ${indicatorColor} rounded-full z-20`}></div>
        </motion.div>

        {/* Center Spindle (Static) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-black rounded-full border border-gray-600 z-30 shadow-lg"></div>
      </motion.div>
    </div>
  );
};

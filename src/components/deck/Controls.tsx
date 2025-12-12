import React from 'react';

interface KnobProps {
  label: string;
  value: number; // 0 to 100
  onChange: (val: number) => void;
  color?: string;
}

export const Knob: React.FC<KnobProps> = ({ label, value, onChange, color = "white" }) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const startYRef = React.useRef(0);
  const startValRef = React.useRef(0);

  // Map 0-100 to rotation degrees (-135 to 135)
  const rotation = (value / 100) * 270 - 135;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startYRef.current = e.clientY;
    startValRef.current = value;
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaY = startYRef.current - e.clientY;
      // Sensitivity: 1px = 1 unit? Maybe slower -> 0.5
      let newValue = startValRef.current + deltaY;
      if (newValue < 0) newValue = 0;
      if (newValue > 100) newValue = 100;

      onChange(newValue);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onChange]);

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div
        onMouseDown={handleMouseDown}
        className="size-10 rounded-full bg-[#2C2C2E] border border-white/10 knob-shadow relative flex items-center justify-center cursor-ns-resize active:scale-95 transition-transform"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <div className={`w-0.5 h-3 absolute top-1 rounded-full transition-colors ${Math.abs(value - 50) < 2 ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-white'}`}></div>
      </div>
      <span className="text-[8px] text-gray-400 font-medium tracking-wide">{label}</span>
    </div>
  );
};

// --- Vertical Volume Fader ---
// --- Vertical Volume Fader ---
interface VolumeFaderProps {
  label: string;
  value: number;
  side: 'A' | 'B';
  onChange: (val: number) => void;
}

export const VolumeFader: React.FC<VolumeFaderProps> = ({ label, value, side, onChange }) => {
  return (
    <div className="flex flex-col items-center gap-2 group h-full justify-end pb-2">
      <div className="w-10 h-40 bg-[#151515] rounded border border-white/5 relative flex justify-center shadow-inner">
        {/* Scale Marks */}
        <div className="absolute inset-0 w-full h-full flex flex-col justify-between py-4 px-1 pointer-events-none opacity-20">
          {[...Array(11)].map((_, i) => (
            <div key={i} className={`w-2 h-px bg-white ${i === 5 ? 'w-4 opacity-50' : ''} self-end`}></div>
          ))}
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          style={{ writingMode: 'vertical-lr', direction: 'rtl' } as any}
        />

        {/* Track */}
        <div className="absolute top-4 bottom-4 w-1.5 bg-black rounded-full border border-white/5"></div>

        {/* Level Meter (background) */}
        <div
          className={`absolute bottom-4 w-1.5 transition-all duration-75 ease-out rounded-full`}
          style={{
            height: `calc(${value}% * 0.8)`,
            background: 'linear-gradient(to top, #10b981, #facc15, #ef4444)'
          }}
        ></div>

        {/* Fader Cap */}
        <div
          className="absolute left-1/2 -translate-x-1/2 w-8 h-5 bg-gradient-to-b from-[#3a3a3c] to-[#1c1c1e] border border-gray-600 rounded shadow-xl flex items-center justify-center pointer-events-none transition-all duration-75 ease-out z-10"
          style={{ bottom: `calc(${value}% * 0.8 + 10px)` }}
        >
          <div className="w-full h-px bg-black/50 absolute top-1/2"></div>
          <div className="w-6 h-0.5 bg-white shadow-[0_0_2px_white]"></div>
        </div>
      </div>
      <span className="text-[9px] font-bold text-gray-500 group-hover:text-white transition-colors tracking-widest">{label}</span>
    </div>
  );
};

// --- Pitch Fader ---
interface PitchFaderProps {
  side: 'left' | 'right';
  value: number; // -50 to +50
  onChange?: (val: number) => void;
}

export const PitchFader: React.FC<PitchFaderProps> = ({ side, value, onChange }) => {
  // Map value (-50 to 50) to percentage (0 to 100)
  // Standard DJ: Top = - (Slow), Bottom = + (Fast)
  // Value -50 (Slow) -> 0%
  // Value +50 (Fast) -> 100%
  const percent = value + 50;

  return (
    <div className="flex flex-col gap-2 items-center">
      <div className="h-64 w-12 flex flex-col items-center justify-between py-2 bg-[#101010] rounded-lg border border-white/5 relative shadow-inner group">

        {/* Scale/Tick Marks */}
        <div className="absolute inset-0 w-full h-full flex flex-col justify-between py-8 px-1 pointer-events-none">
          {[...Array(11)].map((_, i) => (
            <div key={i} className="flex justify-between w-full px-1">
              <div className={`h-px bg-gray-600 ${i === 5 ? 'w-3 bg-white' : 'w-1'}`}></div>
              <div className={`h-px bg-gray-600 ${i === 5 ? 'w-3 bg-white' : 'w-1'}`}></div>
            </div>
          ))}
          {/* Zero Center Light */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-2 rounded-full transition-colors z-20 ${Math.abs(value) < 0.5 ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-[#222]'}`}></div>
        </div>

        <span className="text-[10px] font-bold text-gray-500 select-none z-10">+</span>

        {/* Input */}
        <input
          type="range"
          min="-50"
          max="50"
          step="0.1"
          value={value}
          onChange={(e) => onChange?.(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ns-resize z-30"
          style={{ writingMode: 'vertical-lr', direction: 'ltr' } as any} // ltr: Top=min(-50), Bottom=max(50)
        />

        {/* Track */}
        <div className="absolute top-6 bottom-6 w-1 bg-black border-x border-white/10 left-1/2 -translate-x-1/2"></div>

        {/* Handle */}
        <div
          className="absolute left-1/2 -translate-x-1/2 w-8 h-12 bg-gradient-to-b from-[#2a2a2a] to-[#111] border border-gray-600 rounded shadow-2xl flex items-center justify-center pointer-events-none transition-transform z-20"
          // Use calc(percent% - height/2) logic but mapped to track safe area
          // Track area is approx full height minus padding. 
          // Simple approach: standard top% with translate-y-1/2
          style={{ top: `${percent}%`, transform: 'translate(-50%, -50%)' }}
        >
          <div className="w-6 h-0.5 bg-white/20"></div>
          <div className="absolute w-full h-px bg-black top-1/2 opacity-50"></div>
        </div>

        <span className="text-[10px] font-bold text-gray-500 select-none z-10">-</span>
      </div>

      {/* Reset Button */}
      <button
        onClick={() => onChange?.(0)}
        className="text-[9px] font-bold text-dj-warning hover:text-white border border-dj-warning/30 px-2 py-1 rounded bg-black/50 hover:bg-dj-warning/20 transition-colors"
      >
        RESET
      </button>
    </div>
  );
};

// --- Play Button ---
interface PlayButtonProps {
  playing: boolean;
  color: string;
  onClick: () => void;
}

export const PlayButton: React.FC<PlayButtonProps> = ({ playing, color, onClick }) => {
  // Determine shadow color based on prop
  const shadowClass = color === 'primary'
    ? 'active:shadow-[0_0_15px_rgba(249,245,6,0.5)] active:bg-primary active:text-black'
    : 'active:shadow-[0_0_15px_rgba(0,240,255,0.5)] active:bg-neon-blue active:text-black';

  const activeState = playing
    ? (color === 'primary' ? 'bg-primary text-black shadow-[0_0_15px_rgba(249,245,6,0.4)]' : 'bg-neon-blue text-black shadow-[0_0_15px_rgba(0,240,255,0.4)]')
    : 'bg-[#2C2C2E] text-gray-400 border-white/10';

  return (
    <button
      onClick={onClick}
      className={`size-14 rounded-full border flex items-center justify-center transition-all shadow-lg ${activeState} ${shadowClass}`}
    >
      <span className="material-symbols-outlined text-3xl fill-current">
        {playing ? 'pause' : 'play_arrow'}
      </span>
    </button>
  );
};

// --- Cue Button ---
export const CueButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="size-12 rounded-full bg-[#2C2C2E] border border-white/10 flex items-center justify-center text-gray-400 font-bold text-sm hover:text-white active:bg-white active:text-black transition-colors shadow-lg"
  >
    CUE
  </button>
);

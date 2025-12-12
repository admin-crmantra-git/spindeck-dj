import React, { useEffect } from 'react';
import { VolumeFader, Knob } from '../deck/Controls';
import { useStore } from '../../store';
import { audioEngine } from '../../audio/AudioEngine';

export const Mixer: React.FC = () => {
  const [masterVol, setMasterVol] = React.useState(1);
  const deckAVolume = useStore(state => state.deckA.volume);
  const deckBVolume = useStore(state => state.deckB.volume);
  const crossfader = useStore(state => state.crossfader);

  const deckAEq = useStore(state => state.deckA.eq);
  const deckBEq = useStore(state => state.deckB.eq);

  const setVolume = useStore(state => state.setVolume);
  const setCrossfader = useStore(state => state.setCrossfader);
  const setEq = useStore(state => state.setEq);

  // Sync Audio Engine: Volume & Crossfader
  useEffect(() => {
    // Calculate effective volume based on Volume Fader AND Crossfader
    // Crossfader: -1 (A only) to 1 (B only)
    // Simple linear crossfade (or power curve could be better)

    // A Volume
    const xA = crossfader > 0 ? 1 - crossfader : 1; // 0 to 1
    const volA = (deckAVolume / 100) * xA;
    const deckA = audioEngine.getDeck('A');
    if (deckA) deckA.setVolume(volA * 100); // reuse setVolume logic which divides by 100

    // B Volume
    const xB = crossfader < 0 ? 1 + crossfader : 1; // 0 to 1
    const volB = (deckBVolume / 100) * xB;
    const deckB = audioEngine.getDeck('B');
    if (deckB) deckB.setVolume(volB * 100);

  }, [deckAVolume, deckBVolume, crossfader]);

  // Sync Audio Engine: EQ
  useEffect(() => {
    const mapEq = (val: number) => {
      // Map 0-100 to -20dB to +20dB
      // Center (50) = 0dB
      return ((val - 50) / 25) * 10; // (val - 50) * 0.4
    };

    const deckA = audioEngine.getDeck('A');
    if (deckA) {
      deckA.setEq('low', mapEq(deckAEq.low));
      deckA.setEq('mid', mapEq(deckAEq.mid));
      deckA.setEq('high', mapEq(deckAEq.high));
    }

    const deckB = audioEngine.getDeck('B');
    if (deckB) {
      deckB.setEq('low', mapEq(deckBEq.low));
      deckB.setEq('mid', mapEq(deckBEq.mid));
      deckB.setEq('high', mapEq(deckBEq.high));
    }
  }, [deckAEq, deckBEq]);


  return (
    <div className="bg-dj-panel rounded-xl p-3 border border-white/5 shadow-inner my-2 flex flex-col justify-between h-auto min-h-[400px]">
      <div className="flex justify-between items-stretch gap-2 flex-1">

        {/* Channel A Section */}
        <div className="flex gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/5">
          <VolumeFader
            label="VOL A"
            value={deckAVolume}
            side="A"
            onChange={(val) => setVolume('A', val)}
          />
          {/* EQ A */}
          <div className="flex flex-col gap-2 items-center">
            <span className="text-[10px] text-primary font-bold">EQ A</span>
            <div className="flex flex-col gap-1">
              <Knob label="HI" value={deckAEq.high} onChange={(v) => setEq('A', 'high', v)} />
              <Knob label="MID" value={deckAEq.mid} onChange={(v) => setEq('A', 'mid', v)} />
              <Knob label="LO" value={deckAEq.low} onChange={(v) => setEq('A', 'low', v)} />
            </div>
          </div>
        </div>

        {/* Center: Master & VUs */}
        <div className="flex flex-col justify-center items-center gap-2 min-w-[60px]">
          <div className="h-full relative w-12 bg-black/40 rounded-lg border border-white/10 p-1 flex justify-center">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={masterVol}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setMasterVol(val);
                audioEngine.setMasterVolume(val);
              }}
              className="absolute h-full w-full opacity-0 cursor-pointer z-10"
              style={{ writingMode: 'vertical-lr', direction: 'rtl' } as any}
            />
            {/* Visual Fader Track */}
            <div className="w-1 h-full bg-gray-700 rounded-full relative overflow-hidden">
              <div
                className="absolute bottom-0 w-full bg-dj-warning transition-all duration-75 ease-out"
                style={{ height: `${masterVol * 100}%` }}
              ></div>
            </div>
            {/* Thumb */}
            <div
              className="absolute w-8 h-4 bg-gray-300 rounded shadow-lg border border-black transform translate-y-1/2 pointer-events-none transition-all duration-75 ease-out"
              style={{ bottom: `${masterVol * 100}%` }}
            ></div>
            <span className="absolute bottom-[-20px] text-[8px] font-bold text-gray-400">MASTER</span>
          </div>
        </div>

        {/* Channel B Section */}
        <div className="flex gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/5">
          {/* EQ B */}
          <div className="flex flex-col gap-2 items-center">
            <span className="text-[10px] text-neon-blue font-bold">EQ B</span>
            <div className="flex flex-col gap-1">
              <Knob label="HI" value={deckBEq.high} onChange={(v) => setEq('B', 'high', v)} />
              <Knob label="MID" value={deckBEq.mid} onChange={(v) => setEq('B', 'mid', v)} />
              <Knob label="LO" value={deckBEq.low} onChange={(v) => setEq('B', 'low', v)} />
            </div>
          </div>
          <VolumeFader
            label="VOL B"
            value={deckBVolume}
            side="B"
            onChange={(val) => setVolume('B', val)}
          />
        </div>
      </div>

      {/* Crossfader */}
      <div className="mt-4 px-4 sm:px-8 shrink-0">
        <div className="h-8 w-full bg-[#111] rounded border border-white/5 relative flex items-center px-1 shadow-inner group cursor-pointer">
          {/* Scale markings */}
          <div className="absolute w-full h-full inset-0 flex justify-between px-3 items-center pointer-events-none opacity-20">
            <div className="w-px h-2 bg-white"></div>
            <div className="w-px h-3 bg-white"></div>
            <div className="w-px h-2 bg-white"></div>
          </div>

          {/* Fader Cap */}
          <input
            type="range"
            min="-1"
            max="1"
            step="0.01"
            value={crossfader}
            onChange={(e) => setCrossfader(parseFloat(e.target.value))}
            className="w-full absolute z-10 opacity-0 cursor-pointer h-full"
          />

          <div
            className="size-8 w-12 bg-gradient-to-b from-[#3a3a3c] to-[#1c1c1e] rounded border border-gray-600 shadow-xl absolute top-0 flex items-center justify-center pointer-events-none transition-transform"
            style={{
              left: `calc(${((crossfader + 1) / 2) * 100}% - 24px)`
            }}
          >
            <div className="w-0.5 h-4 bg-primary rounded-full shadow-[0_0_5px_rgba(249,245,6,0.5)]"></div>
          </div>
        </div>

        <div className="flex justify-between px-1 mt-1">
          <span className="text-[8px] font-bold text-primary">A</span>
          <span className="text-[8px] font-bold text-neon-blue">B</span>
        </div>
      </div>
    </div>
  );
};

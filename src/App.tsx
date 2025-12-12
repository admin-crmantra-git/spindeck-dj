import React, { useState } from 'react';
import { Waveform } from './components/ui/Waveform';
import { Deck } from './components/deck/Deck';
import { Mixer } from './components/mixer/Mixer';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'mixer' | 'library' | 'fx' | 'stems'>('mixer');

  return (
    <div className="relative w-full h-full bg-dj-dark flex flex-col text-white shadow-2xl overflow-hidden">

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-dj-panel z-20 shrink-0">
        <button className="text-gray-400 hover:text-white transition-colors">
          <span className="material-symbols-outlined text-2xl">settings</span>
        </button>

        <div className="flex flex-col items-center">
          <div className="text-dj-warning font-bold text-xl tracking-tight leading-none font-display">128.0</div>
          <div className="text-[10px] text-gray-400 font-medium tracking-widest uppercase">Master BPM</div>
        </div>

        <button className="flex items-center justify-center size-8 rounded-full bg-red-500/10 text-red-500 border border-red-500/30 active:bg-red-500/30 transition-colors">
          <span className="material-symbols-outlined text-lg fill-current">fiber_manual_record</span>
        </button>
      </header>

      {/* Sticky Waveform */}
      <Waveform />

      {/* Main Content Area */}
      {/* Mobile: Scrollable Vertical Stack | Desktop: Fixed Horizontal Layout */}
      <div className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 overflow-y-auto md:overflow-hidden p-2 pb-24 md:pb-2 flex flex-col md:flex-row md:items-stretch md:justify-center md:gap-4 lg:gap-8">

          {/* Deck A */}
          <div className="md:flex-1 md:max-w-xl md:flex md:flex-col md:justify-center">
            <Deck side="A" />
          </div>

          {/* Mixer - Central on Desktop */}
          <div className="shrink-0 md:w-80 md:flex md:flex-col md:justify-center my-2 md:my-0">
            <Mixer />
          </div>

          {/* Deck B */}
          <div className="md:flex-1 md:max-w-xl md:flex md:flex-col md:justify-center">
            <Deck side="B" />
          </div>

        </div>
      </div>

      {/* Floating REC Action (Overlay) */}
      <div className="absolute bottom-24 right-4 z-40">
        <button className="size-10 rounded-full bg-[#2C2C2E] border border-white/10 flex items-center justify-center shadow-lg active:scale-95 transition-transform text-white hover:bg-[#3C3C3E]">
          <span className="material-symbols-outlined text-xl">mic</span>
        </button>
      </div>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-[#121212]/95 backdrop-blur border-t border-white/5 flex justify-between items-center px-6 py-4 z-50">
        <NavButton
          icon="library_music"
          label="Library"
          active={activeTab === 'library'}
          onClick={() => setActiveTab('library')}
        />
        <NavButton
          icon="tune"
          label="Mixer"
          active={activeTab === 'mixer'}
          onClick={() => setActiveTab('mixer')}
          hasIndicator
        />
        <NavButton
          icon="piano"
          label="FX/Pads"
          active={activeTab === 'fx'}
          onClick={() => setActiveTab('fx')}
        />
        <NavButton
          icon="graphic_eq"
          label="Stems"
          active={activeTab === 'stems'}
          onClick={() => setActiveTab('stems')}
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{
  icon: string;
  label: string;
  active?: boolean;
  hasIndicator?: boolean;
  onClick: () => void;
}> = ({ icon, label, active, hasIndicator, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-dj-warning' : 'text-gray-500 hover:text-white'}`}
  >
    <div className="relative">
      <span className="material-symbols-outlined text-2xl">{icon}</span>
      {hasIndicator && active && (
        <div className="absolute -top-1 -right-1 size-2 bg-dj-warning rounded-full shadow-[0_0_5px_rgba(249,245,6,1)] animate-pulse"></div>
      )}
    </div>
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default App;

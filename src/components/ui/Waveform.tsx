import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../audio/AudioEngine';

export const Waveform: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // Ensure engine is initialized to get analyser
      if (!audioEngine.analyser) {
        // Even if not initialized, we loop to catch it when it starts
        animationId = requestAnimationFrame(render);
        return;
      }

      const analyser = audioEngine.analyser;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      analyser.getByteFrequencyData(dataArray);

      // Canvas Setup
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Draw Spectrum Bars
      const barWidth = (width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * height;

        // Gradient or Color
        const hue = (i / bufferLength) * 360;
        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;

        ctx.fillRect(x, height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="w-full h-16 bg-[#111] border-b border-white/5 relative z-10">
      <canvas
        ref={canvasRef}
        width={1000}
        height={100}
        className="w-full h-full block"
      />
      {/* Overlay Grid/Text */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20">
        <div className="w-full h-px bg-white/50"></div>
      </div>
    </div>
  );
};

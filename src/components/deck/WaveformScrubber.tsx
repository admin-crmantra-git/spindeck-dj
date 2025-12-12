import React, { useEffect, useRef, useMemo, useState } from 'react';

interface WaveformScrubberProps {
    buffer: AudioBuffer | null;
    currentTime: number;
    duration: number;
    color: string;
    onSeek: (time: number) => void;
    side: 'left' | 'right';
}

export const WaveformScrubber: React.FC<WaveformScrubberProps> = ({
    buffer,
    currentTime,
    duration,
    color,
    onSeek,
    side
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [peaks, setPeaks] = useState<Float32Array | null>(null);

    // 1. Analyze AudioBuffer to generate peaks (Waveform Data)
    useEffect(() => {
        if (!buffer) {
            setPeaks(null);
            return;
        }

        // Optimization: Generate ~1000 peaks for the view
        const channels = buffer.numberOfChannels;
        const rawData = buffer.getChannelData(0); // Use first channel
        const samples = 1000; // Resolution
        const blockSize = Math.floor(rawData.length / samples);
        const generatedPeaks = new Float32Array(samples);

        for (let i = 0; i < samples; i++) {
            const start = i * blockSize;
            let max = 0;
            for (let j = 0; j < blockSize; j++) {
                const val = Math.abs(rawData[start + j]);
                if (val > max) max = val;
            }
            generatedPeaks[i] = max;
        }
        setPeaks(generatedPeaks);
    }, [buffer]);

    // 2. Draw Waveform
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !peaks) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;
        const mid = height / 2;

        ctx.clearRect(0, 0, width, height);

        // Styling
        ctx.fillStyle = color;
        // ctx.shadowBlur = 4;
        // ctx.shadowColor = color;

        // Draw Bars/Path
        const barWidth = width / peaks.length;

        ctx.beginPath();
        for (let i = 0; i < peaks.length; i++) {
            const magnitude = peaks[i] * (height * 0.8); // Scale
            const x = i * barWidth;

            // Mirror style
            ctx.fillRect(x, mid - magnitude / 2, barWidth, magnitude);
        }

        // Progress Overlay
        const progressPct = duration > 0 ? currentTime / duration : 0;
        const progressX = progressPct * width;

        // Draw Played Portion Shading? Or Playhead line?
        // Let's do a mask for played portion
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(0, 0, progressX, height);

        // Playhead Line
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(progressX - 1, 0, 2, height);

        // Reset
        ctx.shadowBlur = 0;

    }, [peaks, currentTime, duration, color]);

    // 3. Interaction
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!containerRef.current || !duration) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, x / rect.width));
        onSeek(pct * duration);

        // Add listener for drag
        const handleMouseMove = (ev: MouseEvent) => {
            const dragX = ev.clientX - rect.left;
            const dragPct = Math.max(0, Math.min(1, dragX / rect.width));
            onSeek(dragPct * duration);
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <div
            ref={containerRef}
            className="w-full h-16 bg-black/40 rounded-lg overflow-hidden cursor-crosshair relative border border-white/5"
            onMouseDown={handleMouseDown}
        >
            <canvas
                ref={canvasRef}
                width={800}
                height={100}
                className="w-full h-full block"
            />
            {/* Guide Lines */}
            <div className="absolute inset-0 pointer-events-none flex justify-between px-4">
                {/* Can add grid markers here */}
            </div>
        </div>
    );
};

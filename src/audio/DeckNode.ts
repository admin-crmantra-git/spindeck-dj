export class DeckNode {
    context: AudioContext;
    gainNode: GainNode;
    eqNodes: {
        low: BiquadFilterNode;
        mid: BiquadFilterNode;
        high: BiquadFilterNode;
    };
    source: AudioBufferSourceNode | null = null;
    buffer: AudioBuffer | null = null;

    // Public State (for external checks)
    isPlaying: boolean = false;
    playbackRate: number = 1;

    // Time Tracking (Robust)
    private bufferPosition: number = 0;
    private lastAnchorTime: number = 0;
    private lastRate: number = 1;

    private onEndedCallback: (() => void) | null = null;

    constructor(context: AudioContext, destination: AudioNode) {
        this.context = context;

        // 1. Create Nodes
        this.gainNode = context.createGain();

        // EQ: Low (Shelf), Mid (Peaking), High (Shelf)
        this.eqNodes = {
            low: context.createBiquadFilter(),
            mid: context.createBiquadFilter(),
            high: context.createBiquadFilter()
        };

        this.eqNodes.low.type = 'lowshelf';
        this.eqNodes.low.frequency.value = 320;

        this.eqNodes.mid.type = 'peaking';
        this.eqNodes.mid.frequency.value = 1000;
        this.eqNodes.mid.Q.value = 1;

        this.eqNodes.high.type = 'highshelf';
        this.eqNodes.high.frequency.value = 3200;

        // 2. Connect Graph
        this.eqNodes.high.connect(this.eqNodes.mid);
        this.eqNodes.mid.connect(this.eqNodes.low);
        this.eqNodes.low.connect(this.gainNode);
        this.gainNode.connect(destination);
    }

    private updateAnchors() {
        if (this.isPlaying) {
            const now = this.context.currentTime;
            const elapsed = now - this.lastAnchorTime;
            this.bufferPosition += elapsed * this.lastRate;
            this.lastAnchorTime = now;
        }
    }

    loadBuffer(buffer: AudioBuffer) {
        this.buffer = buffer;
        this.stop();
        this.bufferPosition = 0;
    }

    play() {
        if (!this.buffer) return;
        if (this.isPlaying) return;

        this.source = this.context.createBufferSource();
        this.source.buffer = this.buffer;
        this.source.playbackRate.value = this.playbackRate;

        this.source.connect(this.eqNodes.high);

        this.source.onended = () => {
            this.isPlaying = false;
            if (this.onEndedCallback) this.onEndedCallback();
        };

        // Start from current buffer position
        // Check bounds
        if (this.bufferPosition < 0) this.bufferPosition = 0;
        if (this.bufferPosition >= this.buffer.duration) this.bufferPosition = 0;

        this.lastAnchorTime = this.context.currentTime;
        this.lastRate = this.playbackRate;

        this.source.start(0, this.bufferPosition);
        this.isPlaying = true;
    }

    pause() {
        if (!this.source || !this.isPlaying) return;

        this.updateAnchors(); // Save progress

        this.source.onended = null;
        this.source.stop();
        this.source = null;
        this.isPlaying = false;
    }

    setPlaybackRate(value: number) {
        // Need to update anchors BEFORE changing rate
        this.updateAnchors();

        this.playbackRate = value;
        this.lastRate = value;

        if (this.source && this.isPlaying) {
            // Cancel scheduled values to ensure immediate scratch response
            this.source.playbackRate.cancelScheduledValues(this.context.currentTime);
            this.source.playbackRate.setValueAtTime(value, this.context.currentTime);
        }
    }

    getCurrentTime() {
        if (this.isPlaying) {
            const now = this.context.currentTime;
            const elapsed = now - this.lastAnchorTime;
            let pos = this.bufferPosition + elapsed * this.lastRate;

            // Clamp for display safety
            if (this.buffer) {
                if (pos < 0) pos = 0;
                if (pos > this.buffer.duration) pos = this.buffer.duration;
            }
            return pos;
        }
        return this.bufferPosition;
    }

    setOnEnded(callback: () => void) {
        this.onEndedCallback = callback;
    }

    setVolume(value: number) {
        this.gainNode.gain.setTargetAtTime(value / 100, this.context.currentTime, 0.01);
    }

    seek(time: number) {
        const wasPlaying = this.isPlaying;
        if (wasPlaying) this.pause();
        this.bufferPosition = time; // Update bufferPosition directly
        if (wasPlaying) this.play();
    }

    setEq(band: 'low' | 'mid' | 'high', value: number) {
        const node = this.eqNodes[band];
        if (node) {
            node.gain.setTargetAtTime(value, this.context.currentTime, 0.05);
        }
    }

    stop() {
        if (this.source) {
            try {
                this.source.onended = null;
                this.source.stop();
            } catch (e) { }
            this.source = null;
        }
        this.isPlaying = false;
        this.bufferPosition = 0;
        this.lastAnchorTime = 0;
    }
}

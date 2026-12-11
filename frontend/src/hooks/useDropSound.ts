import { useCallback, useEffect, useRef, useState } from 'react';

const CUES = {
  countdown: { volume: 0.22, maxDuration: 0.35 },
  unlock: { volume: 0.32, maxDuration: 0.8 },
  curtain: { volume: 0.24, maxDuration: 1.4 },
  reveal: { volume: 0.28, maxDuration: 2.4 },
  success: { volume: 0.20, maxDuration: 0.9 },
} as const;
type Cue = keyof typeof CUES;
type SoundStatus = 'off' | 'loading' | 'on' | 'error';

export function useDropSound(seconds: number, target: number) {
  const [status, setStatus] = useState<SoundStatus>('off');
  const contextRef = useRef<AudioContext | null>(null);
  const buffers = useRef(new Map<Cue, AudioBuffer>());
  const sources = useRef(new Set<AudioBufferSourceNode>());
  const previous = useRef<{ seconds: number; target: number } | null>(null);

  const stop = useCallback(() => {
    for (const source of sources.current) {
      try { source.stop(); } catch { /* Already ended. */ }
    }
    sources.current.clear();
  }, []);

  const dispose = useCallback(() => {
    stop();
    const context = contextRef.current;
    contextRef.current = null;
    buffers.current.clear();
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, [stop]);

  const play = useCallback((cue: Cue, delay = 0) => {
    const context = contextRef.current;
    const buffer = buffers.current.get(cue);
    if (!context || context.state !== 'running' || !buffer || document.hidden) return;
    const { volume, maxDuration } = CUES[cue];
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(context.destination);
    const start = context.currentTime + delay;
    const duration = Math.min(buffer.duration, maxDuration);
    const fade = Math.min(0.09, duration / 3);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.008, fade));
    gain.gain.setValueAtTime(volume, start + duration - fade);
    gain.gain.linearRampToValueAtTime(0, start + duration);
    sources.current.add(source);
    source.onended = () => {
      sources.current.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(start, 0, duration);
  }, []);

  async function toggle() {
    if (status === 'on' || status === 'loading') {
      dispose();
      setStatus('off');
      return;
    }
    setStatus('loading');
    let context: AudioContext | null = null;
    try {
      context = new AudioContext();
      contextRef.current = context;
      // Resume directly in the user's tap, before fetching or decoding.
      await context.resume();
      const entries = await Promise.all((Object.keys(CUES) as Cue[]).map(async cue => {
        const response = await fetch(`${import.meta.env.BASE_URL}assets/sounds/${cue}.mp3`);
        if (!response.ok) throw new Error('Sound unavailable');
        const data = await response.arrayBuffer();
        return [cue, await context!.decodeAudioData(data)] as const;
      }));
      if (contextRef.current !== context) return;
      buffers.current = new Map(entries);
      setStatus('on');
    } catch {
      if (contextRef.current !== context) return;
      dispose();
      setStatus('error');
    }
  }

  useEffect(() => {
    const last = previous.current;
    previous.current = { seconds, target };
    if (!last) return;
    if (last.target !== target) stop();
    if (last.seconds === 0 || document.hidden) return;
    if (seconds === 0 && Date.now() - target < 2500) {
      // Match the CSS reveal: unlock, curtain movement, then ticket arrival.
      stop();
      play('unlock');
      play('curtain', 0.34);
      play('reveal', 1.12);
    } else if (last.target === target && seconds >= 1 && seconds <= 3 && seconds < last.seconds) {
      play('countdown');
    }
  }, [seconds, target, play, stop]);

  useEffect(() => {
    function onVisibility() { if (document.hidden) stop(); }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      dispose();
    };
  }, [dispose, stop]);

  return { status, toggle, confirm: () => play('success') };
}

import { useCallback, useRef } from "react";

/** Short beep for table of contents actions. */
export function useClickSound() {
  const contextRef = useRef<AudioContext | null>(null);

  return useCallback((frequency: number, duration = 80) => {
    try {
      const context = (contextRef.current ??= new AudioContext());
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const end = context.currentTime + duration / 1000;

      oscillator.connect(gain).connect(context.destination);
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.1, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, end);
      oscillator.start();
      oscillator.stop(end);
    } catch {
      // Audio is optional.
    }
  }, []);
}

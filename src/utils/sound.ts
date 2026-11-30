/**
 * Lightweight WebAudio chime — no asset file needed, works offline.
 * We synthesize a short two-tone bell so the timer end is noticeable
 * without being annoying.
 */
export function playChime(): Promise<void> {
  return new Promise((resolve) => {
    try {
      const AudioCtx =
        typeof window !== "undefined"
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;
      if (!AudioCtx) {
        resolve();
        return;
      }
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number, gain = 0.18) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0, now + start);
        env.gain.linearRampToValueAtTime(gain, now + start + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
        osc.connect(env);
        env.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + duration + 0.05);
      };

      playTone(880, 0, 0.45);
      playTone(660, 0.18, 0.6);

      window.setTimeout(() => {
        ctx.close();
        resolve();
      }, 900);
    } catch {
      resolve();
    }
  });
}

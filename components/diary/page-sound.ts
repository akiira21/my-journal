let context: AudioContext | null = null;

/** Browsers allow sound only after a tap, click or key press, so call this from one. */
export function unlockSound() {
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

/** A paper page turning, generated here so there is no audio file to load. */
export function playPageTurn() {
  if (context?.state !== "running") return;
  const rate = context.sampleRate;
  const seconds = 0.75;
  const buffer = context.createBuffer(1, rate * seconds, rate);
  const data = buffer.getChannelData(0);
  let grain = 1;
  for (let i = 0; i < data.length; i++) {
    const t = i / data.length;
    if (i % 220 === 0) grain = 0.25 + Math.random() ** 3; // crinkle
    const sweep = Math.sin(Math.PI * Math.min(t / 0.82, 1)) ** 2 * grain;
    const slap = t > 0.8 ? Math.exp(-(t - 0.8) * 30) * 1.4 : 0; // page landing
    data[i] = (Math.random() * 2 - 1) * (sweep * 0.6 + slap);
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  const now = context.currentTime;
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.Q.value = 0.6;
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.linearRampToValueAtTime(3800, now + seconds * 0.45);
  filter.frequency.linearRampToValueAtTime(1100, now + seconds);
  volume.gain.value = 0.35;
  source.connect(filter).connect(volume).connect(context.destination);
  source.start();
}

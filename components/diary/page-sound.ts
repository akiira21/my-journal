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
  const seconds = 0.6;
  const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / (data.length - 1);
    const envelope = Math.sin(Math.PI * t) ** 1.8;
    const flutter = 0.85 + 0.15 * Math.sin(2 * Math.PI * 7 * t);
    data[i] = (Math.random() * 2 - 1) * envelope * flutter;
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  const now = context.currentTime;
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.Q.value = 0.4;
  filter.frequency.setValueAtTime(700, now);
  filter.frequency.linearRampToValueAtTime(1700, now + seconds * 0.4);
  filter.frequency.exponentialRampToValueAtTime(900, now + seconds);
  volume.gain.setValueAtTime(0.14, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(filter).connect(volume).connect(context.destination);
  source.start(now);
  source.stop(now + seconds);
}

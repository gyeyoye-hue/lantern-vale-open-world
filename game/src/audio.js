// Lantern Vale — gentle generated music and chimes, no audio files.
// Browsers only allow sound after a gesture, so everything starts lazily.

let context = null;
let musicTimer = null;
let step = 0;

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, gainValue, type = 'sine', when = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainValue, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

export function startMusic() {
  if (musicTimer || !ensureContext()) return;
  const playStep = () => {
    const note = MELODY[step % MELODY.length];
    tone(SCALE[note], 1.1, 0.045, 'triangle');
    if (step % 4 === 0) tone(SCALE[note] / 2, 2.2, 0.035, 'sine');
    if (step % 8 === 6) tone(SCALE[(note + 2) % SCALE.length] * 2, 0.7, 0.018);
    step++;
  };
  playStep();
  musicTimer = setInterval(playStep, 620);
}

export const chime = () => { tone(880, 0.5, 0.06); tone(1318.5, 0.8, 0.05, 'sine', 0.09); };
export const fanfare = () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.9, 0.06, 'triangle', i * 0.13));
export const splash = () => tone(220, 0.25, 0.03, 'sine');
export const stepSound = () => tone(140 + Math.random() * 40, 0.07, 0.012, 'triangle');

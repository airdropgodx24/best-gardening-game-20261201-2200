// Tiny procedural sound effects with WebAudio oscillators — no audio files.
// Each garden action gets its own short blip so planting, watering and
// harvesting answer at once, in the ear as well as on screen.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function blip(freqStart, freqEnd, seconds, type, gainValue) {
  const audio = ensureContext();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + seconds);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + seconds);
}

export function soundPlant() { blip(220, 330, 0.12, 'triangle', 0.12); }
export function soundWater() { blip(700, 260, 0.22, 'sine', 0.10); }
export function soundHarvest() { blip(520, 880, 0.16, 'triangle', 0.14); }
export function soundCoin() { blip(980, 1320, 0.14, 'square', 0.06); }
export function soundDay() { blip(392, 523, 0.25, 'sine', 0.10); }
export function soundDeny() { blip(160, 110, 0.14, 'sawtooth', 0.05); }

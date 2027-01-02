// Match-day sounds and buzzes. Web Audio makes them, so nothing to download and they work offline.
// iPhone Safari has no vibration: sound and motion only there.

const MUTE_KEY = 'ps-room-muted'; // a choice for this phone, not part of the saved data

export const isMuted = () => localStorage.getItem(MUTE_KEY) === '1';
export const setMuted = (muted: boolean) => localStorage.setItem(MUTE_KEY, muted ? '1' : '0');

export const buzz = (pattern: number | number[]) => {
  if (!isMuted()) navigator.vibrate?.(pattern);
};

let ac: AudioContext | undefined;
export const audio = () => (ac ??= new AudioContext());

// iOS opens audio only from a finger, and a long press plays from a timer: open it on every lift
addEventListener('pointerup', () => {
  if (!isMuted()) void audio().resume();
});

/** One note. `trill` is the pea rattling in a referee whistle, `fade` how fast it dies away. */
function tone(ac: AudioContext, at: number, freq: number, length: number, { trill = 0, fade = 0 } = {}) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const volume = 0.35;
  osc.frequency.value = freq;
  if (trill) {
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    lfo.frequency.value = 38;
    depth.gain.value = trill;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(at);
    lfo.stop(at + length);
  }
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(volume * Math.exp(-fade * length), at + length - 0.02);
  gain.gain.linearRampToValueAtTime(0, at + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(at);
  osc.stop(at + length);
}

/** A crowd: noise with the lows and highs taken off, swelling and dying. */
function crowd(ac: AudioContext, at: number, length: number) {
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * length), ac.sampleRate);
  const out = buffer.getChannelData(0);
  let low = 0;
  let lower = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / ac.sampleRate;
    const noise = Math.random() * 2 - 1;
    low += 0.22 * (noise - low);
    lower += 0.03 * (noise - lower);
    out[i] = 1.1 * (low - lower) * Math.min(1, t / 0.35, (length - t) / 0.6);
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.connect(ac.destination);
  source.start(at);
}

const whistle = (ac: AudioContext, at: number, length: number) => tone(ac, at, 2350, length, { trill: 160 });

type Cue = { buzz: number | number[]; play: (ac: AudioContext, at: number) => void };

const CUES = {
  kickoff: { buzz: 30, play: (ac, at) => whistle(ac, at, 0.35) },
  fulltime: {
    buzz: [80, 60, 80, 60, 300],
    play: (ac, at) => {
      whistle(ac, at, 0.22);
      whistle(ac, at + 0.32, 0.22);
      whistle(ac, at + 0.64, 0.7);
    },
  },
  alarm: {
    buzz: [200, 80, 200],
    play: (ac, at) => {
      tone(ac, at, 1175, 0.12);
      tone(ac, at + 0.2, 1175, 0.12);
    },
  },
  click: { buzz: 15, play: (ac, at) => tone(ac, at, 900, 0.05, { fade: 40 }) },
  cheer: { buzz: [40, 60, 40], play: (ac, at) => crowd(ac, at, 1.6) },
  paid: {
    buzz: [30, 40, 30],
    play: (ac, at) => {
      tone(ac, at, 988, 0.08);
      tone(ac, at + 0.08, 1319, 0.35, { fade: 8 });
    },
  },
} satisfies Record<string, Cue>;

function flash() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.body.appendChild(document.createElement('div'));
  el.className = 'flash';
  el.animate({ opacity: [1, 0] }, 500).onfinish = () => el.remove();
}

export function cue(name: keyof typeof CUES) {
  if (name === 'fulltime') flash(); // the eye gets it even with sound off
  if (isMuted()) return;
  buzz(CUES[name].buzz);
  try {
    void audio().resume();
    CUES[name].play(audio(), audio().currentTime);
  } catch {
    // a missing speaker must never stop the action that asked for the sound
  }
}

// The الكوز show: one canvas animation and its tune. The sheet plays it and records it as the shared video.
import { iconPath } from '../components/Icon';
import { dir, t } from '../i18n';

const W = 720;
const H = 1280;
export const SIZE = { width: W, height: H };
export const TIPS = ['kooz.tip1', 'kooz.tip2', 'kooz.tip3'] as const;

export type Game = { vs: string; lost: number; won: number; total: number };

// seconds: when the match list slides in, and how long one match takes
const LIST = 3;
const step = (games: number) => Math.min(1, 7 / games);
const row = (i: number, games: number) => LIST + 0.5 + i * step(games);
/** When the tips slide in, after the last match has had its moment. */
const tipsAt = (games: number) => row(games, games) + 1;
export const seconds = (games: number) => tipsAt(games) + 5.5;

const display = (px: number) => `800 ${px}px 'Num', 'Changa Variable'`;

export const loadFonts = (text: string) =>
  Promise.all([display(40), `400 40px 'Alexandria Variable'`].map((f) => document.fonts.load(f, `${text} 0123456789`)));

/** Overshoots then settles; 0 before `from`. */
const pop = (s: number, from: number, length = 0.5) => {
  const p = Math.min(1, Math.max(0, (s - from) / length));
  return p === 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
};

/** The frame at second `s`: the reveal, then the matches, then the tips. */
export function drawKooz(ctx: CanvasRenderingContext2D, s: number, name: string, goals: number, games: Game[]) {
  const css = getComputedStyle(document.documentElement);
  const color = (v: string) => css.getPropertyValue(`--${v}`).trim();
  ctx.direction = dir;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const text = (value: string, x: number, y: number, px: number, fill: string, scale = 1) => {
    if (!scale) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = display(px);
    ctx.fillStyle = color(fill);
    ctx.fillText(value, 0, 0, W - 80);
    ctx.restore();
  };

  ctx.fillStyle = color('field');
  ctx.fillRect(0, 0, W, H);
  // turning rays behind the face
  ctx.save();
  ctx.translate(W / 2, 430);
  ctx.rotate(s * 0.25);
  ctx.fillStyle = color('field-deep');
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1100, -140);
    ctx.lineTo(1100, 140);
    ctx.fill();
  }
  ctx.restore();

  // confetti: balls, squares and triangles, placed by index so every take looks the same
  if (s > 1.4) {
    for (let i = 0; i < 36; i++) {
      const y = ((s - 1.4) * (260 + (i % 7) * 60) + i * 97) % (H + 100);
      ctx.save();
      ctx.translate((i * 211) % W, y - 50);
      ctx.rotate(s * 3 + i);
      ctx.fillStyle = color(['clock', 'live', 'strap'][i % 3]);
      ctx.beginPath();
      if (i % 3 === 0) ctx.arc(0, 0, 10, 0, Math.PI * 2);
      else if (i % 3 === 1) ctx.rect(-8, -8, 16, 16);
      else {
        ctx.moveTo(0, -12);
        ctx.lineTo(11, 9);
        ctx.lineTo(-11, 9);
      }
      ctx.fill();
      ctx.restore();
    }
  }

  // pages slide up: 0 is the reveal, 1 the match list, 2 the tips
  const end = tipsAt(games.length);
  const ease = (from: number) => 1 - (1 - Math.min(1, Math.max(0, (s - from) / 0.5))) ** 3;
  const slide = ease(LIST) + ease(end);
  const page = (n: number, draw: () => void) => {
    if (Math.abs(slide - n) >= 1) return;
    ctx.save();
    ctx.translate(0, (n - slide) * (H - 190));
    ctx.beginPath();
    ctx.rect(0, 190, W, H);
    ctx.clip();
    draw();
    ctx.restore();
  };
  const banner = (y: number, h: number, scale: number) => {
    ctx.fillStyle = color('clock');
    ctx.fillRect((W / 2) * (1 - scale), y, W * scale, h);
  };
  const panel = (x: number, y: number, h: number) => {
    ctx.fillStyle = color('strap');
    ctx.beginPath();
    ctx.roundRect(40 + x, y, W - 80, h, 24);
    ctx.fill();
  };

  const strap = pop(s, 0.1);
  ctx.fillStyle = color('live');
  ctx.fillRect((W / 2) * (1 - strap), 60, W * strap, 110);
  text(t('kooz.breaking'), W / 2, 118, 60, 'text', strap);

  // the loser face: drops spinning, then wobbles on its chin
  const face = (y: number, size: number, drop: number) => {
    ctx.save();
    ctx.translate(W / 2, y - (1 - drop) * 900);
    ctx.rotate((1 - drop) * -3.5 + (s > 1.2 ? Math.sin(s * 9) * 0.18 : 0));
    ctx.scale(size, size);
    ctx.translate(-12, -21);
    ctx.strokeStyle = color('clock');
    ctx.lineWidth = 1.8;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(iconPath('loser')));
    ctx.restore();
  };

  page(0, () => {
    face(700, 18, pop(s, 0.4, 0.8));
    const named = pop(s, 1.5);
    banner(760, 190, named);
    text(name, W / 2, 858, 120, 'ink', named * (1 + Math.sin(s * 12) * 0.03));
    text(t('kooz.story'), W / 2, 1050, 56, 'text', pop(s, 2.2));
  });

  page(1, () => {
    banner(200, 110, 1);
    text(name, W / 2, 258, 72, 'ink');
    // newest row sits at the bottom of the window, older ones slide up out of it
    const shown = games.reduce((n, _, i) => n + ease(row(i, games.length)), 0);
    const up = Math.max(0, shown - 4) * 160;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 330, W, 650);
    ctx.clip();
    games.forEach((g, i) => {
      const p = pop(s, row(i, games.length), 0.4);
      if (!p) return;
      const y = 340 + i * 160 - up + (1 - p) * 200;
      panel(0, y, 140);
      text(`${g.lost} - ${g.won}`, W / 2, y + 50, 72, 'ink');
      text(t('kooz.vs', { names: g.vs }), W / 2, y + 112, 34, 'ink-soft');
    });
    ctx.restore();
    // the count jumps with each row
    let total = 0;
    let bump = 0;
    games.forEach((g, i) => {
      const since = s - row(i, games.length) - 0.2;
      if (since < 0) return;
      total = g.total;
      bump = Math.max(0, 1 - since / 0.3);
    });
    text(String(total), W / 2, 1090, 170, 'clock', 1 + bump * 0.35);
    text(t('kooz.total'), W / 2, 1215, 40, 'soft');
  });

  page(2, () => {
    face(520, 13, 1);
    banner(550, 140, 1);
    text(name, W / 2, 622, 96, 'ink');
    text(t('results.conceded', { n: goals }), W / 2, 745, 56, 'text', pop(s, end + 0.4));
    text(t('kooz.how'), W / 2, 870, 44, 'clock', pop(s, end + 0.9));
    TIPS.forEach((key, i) => {
      const p = pop(s, end + 1.5 + i * 1.1);
      if (!p) return;
      const y = 930 + i * 104;
      const x = (1 - p) * W * (i % 2 ? -1 : 1);
      panel(x, y, 88);
      text(t(key), W / 2 + x, y + 46, 38, 'ink');
    });
  });
}

/** Schedules the whole tune into `out`, starting now. */
export function playTune(ac: AudioContext, out: AudioNode, games: number) {
  const now = ac.currentTime;
  const note = (at: number, freq: number, length: number, type: OscillatorType = 'square', to = freq, vol = 0.18) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + at);
    osc.frequency.exponentialRampToValueAtTime(to, now + at + length);
    gain.gain.setValueAtTime(vol, now + at);
    gain.gain.exponentialRampToValueAtTime(0.001, now + at + length);
    osc.connect(gain).connect(out);
    osc.start(now + at);
    osc.stop(now + at + length);
  };
  note(0.1, 2300, 0.5); // whistle
  note(0.4, 900, 0.8, 'sine', 90, 0.5); // falling face
  note(1.2, 120, 0.4, 'sine', 420, 0.6); // boing
  // sad trombone
  [392, 370, 349].forEach((f, i) => note(1.6 + i * 0.4, f, 0.38, 'sawtooth'));
  note(2.8, 330, 1.1, 'sawtooth', 220);
  note(LIST, 200, 0.5, 'sine', 900, 0.4); // slide up
  // each match: a blip one step higher, and a thud for the count
  for (let i = 0; i < games; i++) {
    const at = row(i, games);
    note(at, 440 * 2 ** (Math.min(i, 14) / 12), 0.15);
    note(at + 0.2, 160, 0.2, 'sine', 60, 0.5);
  }
  // clown polka: oom-pah under a silly tune
  const end = tipsAt(games);
  note(end, 200, 0.5, 'sine', 900, 0.4);
  const melody = [523, 659, 784, 659, 698, 587, 494, 587];
  for (let i = 0; i < 20; i++) {
    const at = end + 0.3 + i * 0.24;
    note(at, i % 2 ? 196 : i % 4 ? 98 : 131, 0.18, 'triangle', undefined, 0.4);
    note(at, melody[i % 8], 0.14);
  }
  TIPS.forEach((_, i) => note(end + 1.5 + i * 1.1, 180, 0.35, 'sine', 700, 0.5));
  note(end + 5.2, 110, 0.25, 'sawtooth', 70, 0.4); // last honk
}

export type Word = {text: string; start: number; end: number};
export type Kind =
  | "phone" | "question" | "book" | "loop" | "fuel"
  | "hide" | "bell" | "far" | "timer" | "algo" | "garden";
export type Shot = {start: number; end: number; kind: Kind};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SHOT_SEC = 7; // a new shot roughly every 7 s
export const MAX_CAPTION_WORDS = 2; // max words per caption line

// First topic mentioned inside a shot's time window decides the scene.
const RULES: {re: RegExp; kind: Kind}[] = [
  {re: /menurut kamu|akar masalah|sini aku/i, kind: "question"},
  {re: /atomic|buku/i, kind: "book"},
  {re: /pemicu|keinginan|tindakan|hadiah/i, kind: "loop"},
  {re: /bahan bakar/i, kind: "fuel"},
  {re: /terlihat|logout|layar utama/i, kind: "hide"},
  {re: /notifikasi/i, kind: "bell"},
  {re: /sulit|luar kamar|tidur/i, kind: "far"},
  {re: /batas waktu|konsekuensi|memuaskan/i, kind: "timer"},
  {re: /algoritma|berhenti scrolling|menarik perhatian/i, kind: "algo"},
  {re: /lingkungan|mendesain|memilih kapan/i, kind: "garden"},
];

export function planShots(words: Word[], totalSec: number): Shot[] {
  const n = Math.max(1, Math.round(totalSec / SHOT_SEC));
  const cuts = [0];
  for (let i = 1; i < n; i++) {
    const target = (i * totalSec) / n;
    let best = target;
    let bestDist = 1.2; // snap to a word start within +-1.2 s
    for (const w of words) {
      const d = Math.abs(w.start - target);
      if (d < bestDist && w.start > cuts[cuts.length - 1] + 4) {
        bestDist = d;
        best = w.start;
      }
    }
    cuts.push(best);
  }
  cuts.push(totalSec);

  const shots: Shot[] = [];
  for (let i = 0; i < n; i++) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const text = words
      .filter((w) => w.start >= start - 0.01 && w.start < end)
      .map((w) => w.text)
      .join(" ");
    let kind: Kind | null = null;
    let at = Infinity;
    for (const r of RULES) {
      const m = r.re.exec(text);
      if (m && m.index < at) {
        at = m.index;
        kind = r.kind;
      }
    }
    shots.push({start, end, kind: kind ?? (i === 0 ? "phone" : shots[i - 1].kind)});
  }
  return shots;
}

// Which stage of the habit loop is being spoken at time t (0..3).
export function stageAt(words: Word[], t: number): number {
  let stage = 0;
  for (const w of words) {
    if (w.start > t + 0.1) break;
    if (/pemicu/i.test(w.text)) stage = 0;
    else if (/keinginan/i.test(w.text)) stage = 1;
    else if (/tindakan/i.test(w.text)) stage = 2;
    else if (/hadiah/i.test(w.text)) stage = 3;
  }
  return stage;
}

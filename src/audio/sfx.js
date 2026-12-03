import { blocks } from '../world/blocks';

const MATERIALS = {
  stone: { thunk: 170, band: 2600, q: 1.4, decay: 0.16, crunch: 0.55 },
  wood: { thunk: 130, band: 1100, q: 3.5, decay: 0.18, crunch: 0.45 },
  soft: { thunk: 95, band: 700, q: 0.8, decay: 0.2, crunch: 0.5 },
  leafy: { thunk: 240, band: 3800, q: 0.6, decay: 0.12, crunch: 0.35 },
};

const MATERIAL_BY_BLOCK = {
  [blocks.stone.id]: 'stone',
  [blocks.coalOre.id]: 'stone',
  [blocks.ironOre.id]: 'stone',
  [blocks.tree.id]: 'wood',
  [blocks.jungleTree.id]: 'wood',
  [blocks.cactus.id]: 'wood',
  [blocks.leaves.id]: 'leafy',
  [blocks.jungleLeaves.id]: 'leafy',
  [blocks.snowLeaves.id]: 'leafy',
};

let ctx = null;
let master = null;
let noise = null;

function audio() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function materialFor(blockId) {
  return MATERIALS[MATERIAL_BY_BLOCK[blockId] ?? 'soft'];
}

function jitter(amount) {
  return 1 + (Math.random() * 2 - 1) * amount;
}

function envelope(t, peak, attack, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(master);
  return g;
}

function noiseBurst(t, duration, filterType, freq, q, peak, decay) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = jitter(0.2);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  src.connect(filter).connect(envelope(t, peak, 0.002, decay));
  src.start(t, Math.random() * 0.5, duration);
}

function thump(t, freq, peak, decay, type = 'sine') {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq * 1.8, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
  osc.connect(envelope(t, peak, 0.004, decay));
  osc.start(t);
  osc.stop(t + decay + 0.05);
}

export function playPlace(blockId) {
  if (!audio()) return;
  const m = materialFor(blockId);
  const t = ctx.currentTime;
  const pitch = jitter(0.08);
  thump(t, m.thunk * pitch, 0.9, 0.09);
  noiseBurst(t, 0.05, 'lowpass', m.band * 0.5 * pitch, 0.7, 0.25, 0.03);
}

export function playBreak(blockId) {
  if (!audio()) return;
  const m = materialFor(blockId);
  const t = ctx.currentTime;
  const pitch = jitter(0.12);
  noiseBurst(t, m.decay + 0.05, 'bandpass', m.band * pitch, m.q, m.crunch * 1.6, m.decay);
  noiseBurst(t + 0.025 * jitter(0.4), 0.06, 'highpass', m.band * 1.5 * pitch, 0.5, m.crunch * 0.8, 0.04);
  thump(t, m.thunk * 0.7 * pitch, 0.5, 0.07, 'triangle');
}

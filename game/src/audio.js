// Tiny WebAudio sound effects, synthesised live — no audio files.
let ctx = null;
export let soundOn = true;
export function setSound(on) { soundOn = on; }
function tone(freq, dur, type, gain, slideTo) {
  if (!soundOn) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.08),
  play:  () => { tone(520, 0.1, 'triangle', 0.1, 780); },
  hit:   () => tone(180, 0.16, 'sawtooth', 0.13, 70),
  block: () => tone(320, 0.12, 'square', 0.07, 240),
  hurt:  () => tone(140, 0.22, 'sawtooth', 0.14, 60),
  draw:  () => tone(880, 0.06, 'sine', 0.06, 1180),
  coin:  () => { tone(988, 0.09, 'square', 0.07); setTimeout(() => tone(1319, 0.14, 'square', 0.07), 70); },
  win:   () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.12), i * 130)),
  lose:  () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.12), i * 170)),
  relic: () => [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'sine', 0.1), i * 90)),
};

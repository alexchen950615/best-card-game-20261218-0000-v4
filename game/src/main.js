// Aetherfall entry point: wires UI actions, keyboard controls and first render.
import { G, bus, newRun, loadRun, settings, saveSettings } from './state.js';
import { render } from './screens.js';
import { enterNode, playCard, endTurn, usePotion, takeRewardCard, buyShop,
  restChoice, eventChoice, leaveToMap } from './battle.js';
import { sfx, setSound } from './audio.js';

let toastTimer = null;
bus.render = render;
bus.toast = msg => {
  G.toast = msg; render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { G.toast = ''; render(); }, 2400);
};
setSound(settings.sound);

window.UI = {
  newRun: () => { sfx.click(); newRun(); render(); },
  continueRun: () => { sfx.click(); if (loadRun()) render(); },
  goto: screen => { sfx.click(); G.screen = screen; render(); },
  overlay: name => { G.overlay = name; render(); },
  enterNode: (r, i) => { sfx.click(); enterNode(r, i); },
  playCard: i => playCard(i),
  endTurn: () => { sfx.click(); endTurn(); },
  target: i => { if (G.battle && G.battle.foes[i].hp > 0) { G.battle.target = i; render(); } },
  usePotion: i => usePotion(i),
  takeReward: id => { sfx.click(); takeRewardCard(id); },
  buy: (kind, i) => buyShop(kind, i),
  rest: kind => { sfx.click(); restChoice(kind); },
  eventChoice: i => { sfx.click(); eventChoice(i); },
  leaveToMap: () => { sfx.click(); leaveToMap(); },
  toggleSound: () => { settings.sound = !settings.sound; setSound(settings.sound); saveSettings(); render(); },
  toggleAnim: () => { settings.anim = !settings.anim; saveSettings(); render(); },
};

document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'escape') { G.overlay = null; render(); return; }
  if (k === 'm') { window.UI.toggleSound(); return; }
  if (k === 'd' && G.runActive) { G.overlay = G.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (G.screen === 'battle' && G.battle) {
    if (k >= '1' && k <= '9') playCard(Number(k) - 1);
    else if (k === 'e' || k === ' ') { e.preventDefault(); endTurn(); }
  } else if (G.screen === 'title' && (k === 'enter' || k === ' ')) {
    e.preventDefault(); window.UI.newRun();
  }
});

render();

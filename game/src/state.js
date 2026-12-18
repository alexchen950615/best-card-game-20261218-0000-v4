// Run state, map generation, persistence and shared helpers.
import { STARTER_DECK } from './data-cards.js';

export const bus = { render: () => {}, toast: () => {} };
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
export const settings = store.get('aetherfall-settings', { sound: true, anim: true });
export function saveSettings() { store.set('aetherfall-settings', settings); }
export const stats = store.get('aetherfall-stats', { runs: 0, wins: 0, battlesWon: 0, bestFloor: 0, cardsPlayed: 0 });
export function saveStats() { store.set('aetherfall-stats', stats); }

export const G = {
  screen: 'title', hp: 72, maxHp: 72, gold: 99, floor: 0,
  deck: [], relics: [], potions: [], map: [], pos: null, // pos = {row, idx} or null at start
  battle: null, reward: null, shop: null, event: null, message: '', overlay: null,
  phoenixUsed: false, runActive: false,
};
export function hasRelic(id) { return G.relics.includes(id); }
export function heal(n) { G.hp = Math.min(G.maxHp, G.hp + n); }

const NODE_ICON = { battle: '⚔️', elite: '💀', event: '❓', shop: '🛒', rest: '🔥', treasure: '🎁', boss: '👑' };
export { NODE_ICON };
export function generateMap() {
  const rows = [];
  const kinds = ['battle','battle','battle','event','battle','shop','battle','elite','battle','event'];
  for (let r = 0; r < 10; r++) {
    const count = r === 9 ? 1 : rnd(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind;
      if (r === 9) kind = 'boss';
      else if (r === 0) kind = 'battle';
      else if (r === 4) kind = i === 0 ? 'treasure' : pick(['battle','rest','event']);
      else if (r === 8) kind = i === 0 ? 'rest' : pick(['battle','elite','shop']);
      else kind = pick(kinds);
      row.push({ kind, x: count === 1 ? 50 : 12 + (76 * i) / (count - 1) + rnd(-4, 4), next: [], done: false });
    }
    rows.push(row);
  }
  for (let r = 0; r < 9; r++) {
    rows[r].forEach((node, i) => {
      const targets = new Set();
      const frac = rows[r].length === 1 ? 0.5 : i / (rows[r].length - 1);
      const centre = Math.round(frac * (rows[r + 1].length - 1));
      targets.add(centre);
      if (Math.random() < 0.55) targets.add(Math.max(0, Math.min(rows[r + 1].length - 1, centre + pick([-1, 1]))));
      node.next = [...targets];
    });
    // guarantee every next-row node is reachable
    rows[r + 1].forEach((_, j) => {
      if (!rows[r].some(n => n.next.includes(j))) {
        const frac = rows[r + 1].length === 1 ? 0.5 : j / (rows[r + 1].length - 1);
        rows[r][Math.round(frac * (rows[r].length - 1))].next.push(j);
      }
    });
  }
  return rows;
}
export function reachable(row, idx) {
  if (!G.pos) return row === 0;
  if (row !== G.pos.row + 1) return false;
  return G.map[G.pos.row][G.pos.idx].next.includes(idx);
}
export function newRun() {
  G.hp = 72; G.maxHp = 72; G.gold = 99; G.floor = 0;
  G.deck = STARTER_DECK.map(id => ({ id, up: false }));
  G.relics = []; G.potions = ['heal'];
  G.map = generateMap(); G.pos = null; G.battle = null; G.reward = null;
  G.phoenixUsed = false; G.runActive = true; G.screen = 'map'; G.message = 'Choose your first path, Skyfarer.';
  stats.runs++; saveStats(); saveRun();
}
export function saveRun() {
  if (!G.runActive) return;
  store.set('aetherfall-save', { hp: G.hp, maxHp: G.maxHp, gold: G.gold, floor: G.floor, deck: G.deck,
    relics: G.relics, potions: G.potions, map: G.map, pos: G.pos, phoenixUsed: G.phoenixUsed });
}
export function loadRun() {
  const s = store.get('aetherfall-save', null);
  if (!s) return false;
  Object.assign(G, s, { runActive: true, screen: 'map', battle: null, reward: null,
    message: 'Run resumed. Choose your path.' });
  return true;
}
export function hasSave() { return !!store.get('aetherfall-save', null); }
export function clearSave() { store.del('aetherfall-save'); }

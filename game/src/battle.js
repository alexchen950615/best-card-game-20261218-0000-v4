// Battle engine: turns, card resolution, enemy intents, rewards, node outcomes.
import { G, bus, rnd, pick, shuffle, heal, hasRelic, saveRun, clearSave, stats, saveStats } from './state.js';
import { CARDS, CARD_BY_ID, cardFx } from './data-cards.js';
import { ENEMIES, RELICS, POTIONS, EVENTS } from './data-foes.js';
import { sfx } from './audio.js';

export function enterNode(row, idx) {
  const node = G.map[row][idx];
  G.pos = { row, idx }; G.floor = row + 1;
  stats.bestFloor = Math.max(stats.bestFloor, G.floor); saveStats();
  node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startBattle(node.kind);
  else if (node.kind === 'shop') openShop();
  else if (node.kind === 'event') { G.event = pick(EVENTS); G.screen = 'event'; }
  else if (node.kind === 'rest') G.screen = 'rest';
  else if (node.kind === 'treasure') { gainRelic(); G.screen = 'treasure'; }
  saveRun(); bus.render();
}
function foeFor(tier, floor) {
  const pool = ENEMIES.filter(e => e.tier === tier);
  const base = tier === 'boss' ? pool[0] : pick(pool);
  const scale = 1 + Math.max(0, floor - 1) * 0.05;
  return { ...base, hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale),
    block: 0, str: 0, venom: hasRelic('venom_vial') ? 3 : 0, weak: 0, vuln: 0,
    moveIdx: rnd(0, base.moves.length - 1), intent: null, uid: Math.random().toString(36).slice(2) };
}
export function startBattle(kind) {
  const foes = [foeFor(kind === 'battle' ? 'normal' : kind, G.floor)];
  if (kind === 'battle' && G.floor >= 3 && Math.random() < 0.45) foes.push(foeFor('normal', G.floor));
  if (kind === 'elite' && Math.random() < 0.4) foes.push(foeFor('normal', G.floor));
  G.battle = {
    kind, foes, target: 0, turn: 1, energy: 3, maxEnergy: 3,
    block: hasRelic('stone_bulwark') ? 8 : 0, str: hasRelic('ember_heart') ? 1 : 0,
    weak: 0, vuln: 0, drawPile: shuffle(G.deck), hand: [], discard: [], exhaustPile: [],
    suitsThisTurn: [], cardsThisTurn: 0, log: [], floaters: [], busy: false, over: false,
  };
  if (hasRelic('gale_boots')) G.battle.energy += 1;
  foes.forEach(f => rollIntent(f));
  drawCards(5 + (hasRelic('tide_pearl') ? 1 : 0));
  G.screen = 'battle';
  log(`⚔️ ${foes.map(f => f.name).join(' & ')} appeared!`);
}
function rollIntent(f) {
  f.intent = f.moves[f.moveIdx % f.moves.length];
  f.moveIdx++;
}
function log(msg) { const b = G.battle; if (b) { b.log.unshift(msg); b.log = b.log.slice(0, 6); } }
function floater(target, text, cls) {
  const b = G.battle; if (!b) return;
  b.floaters.push({ target, text, cls, id: Math.random().toString(36).slice(2) });
  b.floaters = b.floaters.slice(-10);
}
export function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (!b.drawPile.length) { b.drawPile = shuffle(b.discard); b.discard = []; }
    if (!b.drawPile.length) return;
    if (b.hand.length >= 10) return;
    b.hand.push(b.drawPile.pop());
  }
}
function damageFoe(f, raw, ignoreBlock) {
  let dmg = raw;
  if (f.vuln > 0) dmg = Math.round(dmg * 1.5);
  let dealt = dmg;
  if (!ignoreBlock && f.block > 0) { const absorbed = Math.min(f.block, dmg); f.block -= absorbed; dealt = dmg - absorbed; }
  f.hp -= dealt;
  floater(f.uid, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'dmg' : 'blk');
  return dealt;
}
function damagePlayer(raw) {
  const b = G.battle;
  let dmg = raw;
  if (b.vuln > 0) dmg = Math.round(dmg * 1.5);
  let dealt = dmg;
  if (b.block > 0) { const absorbed = Math.min(b.block, dmg); b.block -= absorbed; dealt = dmg - absorbed; }
  G.hp -= dealt;
  floater('player', dealt > 0 ? `-${dealt}` : 'Blocked!', dealt > 0 ? 'hurt' : 'blk');
  if (dealt > 0) sfx.hurt(); else sfx.block();
  return dealt;
}
export function playCard(handIdx) {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  const inst = b.hand[handIdx];
  if (!inst) return;
  const card = CARD_BY_ID[inst.id];
  if (card.cost > b.energy) { bus.toast('Not enough Energy!'); return; }
  b.energy -= card.cost;
  b.hand.splice(handIdx, 1);
  const fx = cardFx(card, inst.up);
  b.cardsThisTurn++; stats.cardsPlayed++; saveStats();
  // Suit Resonance: second card of the same suit this turn is empowered.
  const resonance = b.suitsThisTurn.includes(card.suit);
  b.suitsThisTurn.push(card.suit);
  const bonus = resonance ? (hasRelic('war_drum') ? 6 : 3) : 0;
  const bellBonus = (hasRelic('storm_bell') && b.cardsThisTurn % 3 === 0) ? 4 : 0;
  if (resonance) log(`✨ Resonance! ${card.name} is empowered (+${bonus}).`);
  const targets = fx.all ? b.foes.filter(f => f.hp > 0) : [b.foes[b.target] && b.foes[b.target].hp > 0 ? b.foes[b.target] : b.foes.find(f => f.hp > 0)];
  if (fx.dmg) {
    sfx.hit();
    for (const f of targets) for (let h = 0; h < (fx.hits || 1); h++)
      damageFoe(f, Math.max(0, fx.dmg + b.str + bonus + bellBonus - (b.weak > 0 ? Math.ceil(fx.dmg * 0.25) : 0)));
  }
  for (const f of targets) {
    if (!f) continue;
    if (fx.venom) { f.venom += fx.venom + (resonance ? 1 : 0); floater(f.uid, `☠️${fx.venom}`, 'venom'); }
    if (fx.weak) f.weak += fx.weak;
    if (fx.vuln) f.vuln += fx.vuln;
  }
  if (fx.block) { b.block += fx.block + bonus; sfx.block(); floater('player', `🛡️+${fx.block + bonus}`, 'blk'); }
  if (fx.draw) { drawCards(fx.draw); sfx.draw(); }
  if (fx.energy) b.energy += fx.energy;
  if (fx.heal) { heal(fx.heal); floater('player', `💚+${fx.heal}`, 'heal'); }
  if (fx.str) { b.str += fx.str; floater('player', `💪+${fx.str}`, 'buff'); }
  if (fx.gold) { G.gold += fx.gold; sfx.coin(); }
  sfx.play();
  log(`🃏 You played ${card.name}${inst.up ? '+' : ''}.`);
  (fx.exhaust ? b.exhaustPile : b.discard).push(inst);
  checkBattleEnd();
  bus.render();
}
export function usePotion(idx) {
  const b = G.battle, id = G.potions[idx];
  if (!id) return;
  const p = POTIONS.find(x => x.id === id);
  if (!b && id !== 'heal') { bus.toast('Use that in battle.'); return; }
  G.potions.splice(idx, 1);
  if (id === 'heal') heal(18);
  else if (id === 'energy') b.energy += 2;
  else if (id === 'block') b.block += 16;
  else if (id === 'draw') drawCards(3);
  else if (id === 'strength') b.str += 2;
  else if (id === 'fire') { const f = b.foes[b.target]; if (f) damageFoe(f, 18, true); }
  log(`🧪 Used ${p.name}.`); sfx.relic();
  if (b) checkBattleEnd();
  saveRun(); bus.render();
}
export function endTurn() {
  const b = G.battle;
  if (!b || b.busy || b.over) return;
  b.busy = true;
  b.discard.push(...b.hand); b.hand = [];
  bus.render();
  setTimeout(() => {
    for (const f of b.foes) {
      if (f.hp <= 0) continue;
      if (f.venom > 0) { f.hp -= f.venom; floater(f.uid, `☠️-${f.venom}`, 'venom'); log(`☠️ Venom deals ${f.venom} to ${f.name}.`); f.venom = Math.max(0, f.venom - 1); }
      if (f.hp <= 0) continue;
      const m = f.intent;
      if (m.kind === 'attack') {
        let n = m.n + f.str;
        if (f.weak > 0) n = Math.round(n * 0.75);
        log(`${f.icon} ${f.name} uses ${m.label} for ${n}.`);
        damagePlayer(n);
      } else if (m.kind === 'block') { f.block += m.n; log(`${f.icon} ${f.name} gains ${m.n} Block.`); }
      else if (m.kind === 'buff') { f.str += m.n; log(`${f.icon} ${f.name} gains ${m.n} Strength!`); }
      else if (m.kind === 'debuff') { b.weak += m.n; log(`${f.icon} ${f.name} Weakens you (${m.n}).`); }
      else if (m.kind === 'venom') { const d = damagePlayer(m.n); log(`${f.icon} ${f.name} spits venom (${d} through).`); }
      if (f.weak > 0) f.weak--;
      if (f.vuln > 0) f.vuln--;
      rollIntent(f);
      if (G.hp <= 0) break;
    }
    if (checkBattleEnd()) { bus.render(); return; }
    b.turn++; b.energy = b.maxEnergy; b.block = 0;
    if (b.weak > 0) b.weak--;
    if (b.vuln > 0) b.vuln--;
    b.suitsThisTurn = []; b.cardsThisTurn = 0;
    drawCards(5);
    b.busy = false;
    bus.render();
  }, 650);
}
function checkBattleEnd() {
  const b = G.battle;
  if (!b || b.over) return true;
  if (G.hp <= 0) {
    if (hasRelic('phoenix_feather') && !G.phoenixUsed) {
      G.phoenixUsed = true; G.hp = Math.round(G.maxHp * 0.3);
      log('🪶 The Phoenix Feather flares — you rise again!');
      sfx.relic(); return false;
    }
    b.over = true; G.screen = 'gameover'; G.runActive = false; clearSave(); sfx.lose();
    return true;
  }
  if (b.foes.every(f => f.hp <= 0)) {
    b.over = true; stats.battlesWon++; saveStats();
    if (hasRelic('moon_chalice')) heal(4);
    let gold = b.kind === 'boss' ? 120 : b.kind === 'elite' ? rnd(45, 70) : rnd(18, 34);
    if (hasRelic('golden_compass')) gold = Math.round(gold * 1.3);
    G.gold += gold; sfx.win(); sfx.coin();
    const choices = draftChoices();
    G.reward = { gold, choices, relic: b.kind !== 'battle' ? rollRelic() : null, boss: b.kind === 'boss' };
    if (G.reward.relic) { G.relics.push(G.reward.relic.id); applyRelic(G.reward.relic); }
    G.screen = 'reward'; G.battle = null;
    saveRun();
    return true;
  }
  return false;
}
function draftChoices() {
  const n = hasRelic('aether_lens') ? 4 : 3;
  const pool = CARDS.filter(c => !['ember_strike','tide_guard'].includes(c.id));
  const out = [];
  while (out.length < n) {
    const roll = Math.random();
    const rarity = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const c = pick(pool.filter(x => x.rarity === rarity));
    if (c && !out.includes(c.id)) out.push(c.id);
  }
  return out;
}
export function takeRewardCard(id) {
  if (id) { G.deck.push({ id, up: false }); bus.toast(`Added ${CARD_BY_ID[id].name} to your deck.`); }
  finishReward();
}
function finishReward() {
  const boss = G.reward && G.reward.boss;
  G.reward = null;
  if (boss) {
    G.screen = 'victory'; G.runActive = false; stats.wins++; saveStats(); clearSave(); sfx.win();
  } else { G.screen = 'map'; G.message = 'Victory! Choose your next path.'; saveRun(); }
  bus.render();
}
function rollRelic() {
  const pool = RELICS.filter(r => !G.relics.includes(r.id));
  return pool.length ? pick(pool) : null;
}
function applyRelic(r) {
  if (r.id === 'star_chart') { G.maxHp += 10; heal(10); }
}
export function gainRelic() {
  const r = rollRelic();
  G.reward = { relic: r, gold: 0, choices: [] };
  if (r) { G.relics.push(r.id); applyRelic(r); sfx.relic(); }
}
export function openShop() {
  const discount = hasRelic('lucky_coin') ? 0.75 : 1;
  const cards = shuffle(CARDS.filter(c => c.rarity !== 'common')).slice(0, 4)
    .map(c => ({ id: c.id, price: Math.round((c.rarity === 'rare' ? 110 : 65) * discount), sold: false }));
  const potions = shuffle(POTIONS).slice(0, 2).map(p => ({ id: p.id, price: Math.round(p.price * discount), sold: false }));
  const relic = rollRelic();
  G.shop = { cards, potions, relic: relic ? { ...relic, price: Math.round(140 * discount), sold: false } : null,
    removePrice: Math.round(60 * discount), removed: false };
  G.screen = 'shop';
}
export function buyShop(kind, idx) {
  const s = G.shop;
  if (kind === 'card') { const it = s.cards[idx]; if (!pay(it)) return; it.sold = true; G.deck.push({ id: it.id, up: false }); }
  else if (kind === 'potion') { const it = s.potions[idx]; if (G.potions.length >= 3) { bus.toast('Potion belt full (3).'); return; } if (!pay(it)) return; it.sold = true; G.potions.push(it.id); }
  else if (kind === 'relic') { if (!pay(s.relic)) return; s.relic.sold = true; G.relics.push(s.relic.id); applyRelic(s.relic); sfx.relic(); }
  else if (kind === 'remove') {
    if (s.removed || G.gold < s.removePrice) { bus.toast('Cannot remove now.'); return; }
    G.gold -= s.removePrice; s.removed = true;
    const i = G.deck.findIndex(d => !d.up); if (i >= 0) G.deck.splice(i, 1);
    bus.toast('A card was removed from your deck.');
  }
  sfx.coin(); saveRun(); bus.render();
  function pay(it) { if (!it || it.sold) return false; if (G.gold < it.price) { bus.toast('Not enough gold!'); return false; } G.gold -= it.price; return true; }
}
export function restChoice(kind) {
  if (kind === 'heal') { heal(24 + (hasRelic('iron_ration') ? 15 : 0)); bus.toast('You rest and recover.'); }
  else {
    const upgradable = G.deck.filter(d => !d.up);
    if (upgradable.length) { const d = pick(upgradable); d.up = true; bus.toast(`Upgraded ${CARD_BY_ID[d.id].name}!`); }
  }
  G.screen = 'map'; G.message = 'Refreshed. Choose your next path.';
  saveRun(); bus.render();
}
export function eventChoice(idx) {
  const ch = G.event.choices[idx];
  if (ch.needGold && G.gold < ch.needGold) { bus.toast('Not enough gold!'); return; }
  const fx = ch.fx || {};
  if (fx.gold) G.gold += fx.gold;
  if (fx.heal) heal(fx.heal);
  if (fx.hp) G.hp += fx.hp;
  if (fx.maxhp) { G.maxHp += fx.maxhp; heal(fx.maxhp); }
  if (fx.relic) gainRelic();
  if (fx.rareCard) { const c = pick(CARDS.filter(x => x.rarity === 'rare')); G.deck.push({ id: c.id, up: false }); bus.toast(`Gained ${c.name}!`); }
  if (fx.potion && G.potions.length < 3) G.potions.push(pick(POTIONS).id);
  if (fx.potionId && G.potions.length < 3) G.potions.push(fx.potionId);
  if (fx.upgradeRandom) { const u = G.deck.filter(d => !d.up); if (u.length) pick(u).up = true; }
  if (G.hp <= 0) { G.hp = 0; G.screen = 'gameover'; G.runActive = false; clearSave(); sfx.lose(); bus.render(); return; }
  G.event = null; G.screen = 'map'; G.message = 'The road winds onward…';
  saveRun(); bus.render();
}
export function leaveToMap() { G.screen = 'map'; G.message = 'Choose your next path.'; saveRun(); bus.render(); }

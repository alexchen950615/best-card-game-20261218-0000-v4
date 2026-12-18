// All screens: title, map, battle table, rewards, shop, rest, events, codex.
import { G, reachable, NODE_ICON, settings, stats, hasSave } from './state.js';
import { CARDS, CARD_BY_ID, SUITS, upgradedText } from './data-cards.js';
import { RELICS, POTIONS } from './data-foes.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function cardHtml(inst, opts = {}) {
  const c = typeof inst === 'string' ? CARD_BY_ID[inst] : CARD_BY_ID[inst.id];
  const up = typeof inst === 'object' && inst.up;
  const suit = SUITS[c.suit];
  const afford = opts.energy === undefined || c.cost <= opts.energy;
  return `<div class="card rarity-${c.rarity} ${afford ? '' : 'unafford'} ${opts.small ? 'small' : ''}"
    style="--suit:${suit.color}" ${opts.onclick ? `onclick="${opts.onclick}"` : ''} title="${esc(c.name)}">
    <div class="card-cost">${c.cost}</div>
    <div class="card-name">${esc(c.name)}${up ? '<span class="plus">+</span>' : ''}</div>
    <div class="card-art">${c.icon}<span class="suit-shape">${suit.shape}</span></div>
    <div class="card-type">${suit.icon} ${suit.name} · ${c.type} · ${c.rarity}</div>
    <div class="card-text">${esc(up ? upgradedText(c) : c.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}
function topBar() {
  if (!G.runActive && G.screen !== 'battle') return '';
  return `<div class="topbar">
    <span class="tb-item hp">❤️ ${G.hp}/${G.maxHp}</span>
    <span class="tb-item gold">🪙 ${G.gold}</span>
    <span class="tb-item">🗺️ Floor ${Math.max(1, G.floor)}/10</span>
    <span class="tb-relics">${G.relics.map(id => { const r = RELICS.find(x => x.id === id); return `<span title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</span>`; }).join(' ')}</span>
    <span class="tb-potions">${G.potions.map((id, i) => { const p = POTIONS.find(x => x.id === id);
      return `<button class="potion-btn" title="${esc(p.name)}: ${esc(p.text)}" onclick="UI.usePotion(${i})">${p.icon}</button>`; }).join('')}</span>
    <button class="tb-btn" onclick="UI.overlay('deck')">🃏 Deck (${G.deck.length})</button>
    <button class="tb-btn" onclick="UI.overlay('settings')">⚙️</button>
  </div>`;
}
function titleScreen() {
  return `<div class="screen title-screen">
    <div class="stars"></div>
    <div class="title-suits">🔥 💧 🌀 🪨</div>
    <h1 class="game-title">AETHERFALL</h1>
    <div class="game-subtitle">✦ Relics of the Sunken Sky ✦</div>
    <p class="title-blurb">A roguelite deckbuilder. Climb 10 floors of a fallen sky-city,
      chain suit <b>Resonance</b>, draft from <b>${CARDS.length} cards</b>, collect relics —
      and dethrone <b>Vexalia, the Sky Tyrant</b>.</p>
    <div class="title-menu">
      <button class="big-btn primary" onclick="UI.newRun()">▶ &nbsp;New Run</button>
      ${hasSave() ? '<button class="big-btn" onclick="UI.continueRun()">⏵ &nbsp;Continue Run</button>' : ''}
      <button class="big-btn" onclick="UI.goto('howto')">📖 &nbsp;How to Play</button>
      <button class="big-btn" onclick="UI.goto('codex')">🗂️ &nbsp;Card Codex (${CARDS.length})</button>
      <button class="big-btn" onclick="UI.overlay('settings')">⚙️ &nbsp;Settings</button>
    </div>
    <div class="title-stats">Runs ${stats.runs} · Victories ${stats.wins} · Battles won ${stats.battlesWon} · Best floor ${stats.bestFloor}/10</div>
    <div class="title-hint">Mouse + keyboard: 1–9 play a card · E end turn · D deck · M mute</div>
  </div>`;
}
function howtoScreen() {
  return `<div class="screen panel-screen"><h2>📖 How to Play</h2>
  <div class="howto-grid">
    <div class="howto-card"><h3>🗺️ Climb</h3><p>Pick a glowing node each floor: ⚔️ battle, 💀 elite, ❓ event, 🛒 shop, 🔥 rest, 🎁 treasure. Floor 10 holds the boss.</p></div>
    <div class="howto-card"><h3>⚡ Energy</h3><p>You have <b>3 Energy</b> per turn. Click a card (or press 1–9) to play it. Click an enemy to target it. Press <b>E</b> to end your turn.</p></div>
    <div class="howto-card"><h3>👁️ Read intents</h3><p>The card above each enemy shows its next move — attack damage, block, buff or curse. Plan your Block around it!</p></div>
    <div class="howto-card"><h3>✨ Resonance</h3><p>Play a second card of the <b>same suit</b> in one turn (🔥 Ember, 💧 Tide, 🌀 Gale, 🪨 Stone) and it is empowered: +3 damage or Block.</p></div>
    <div class="howto-card"><h3>☠️ Statuses</h3><p><b>Venom</b> ticks down each enemy turn. <b>Weak</b> cuts attack damage. <b>Vulnerable</b> takes +50% damage. <b>Strength</b> adds to every hit.</p></div>
    <div class="howto-card"><h3>🏆 Grow</h3><p>Win battles to draft new cards, buy relics and potions, rest to heal or upgrade. Death ends the run — the sky remembers.</p></div>
  </div>
  <button class="big-btn primary" onclick="UI.goto('title')">← Back</button></div>`;
}
function codexScreen() {
  return `<div class="screen panel-screen"><h2>🗂️ Card Codex — all ${CARDS.length} cards</h2>
  <div class="codex-grid">${CARDS.map(c => cardHtml(c.id, { small: true })).join('')}</div>
  <button class="big-btn primary" onclick="UI.goto('title')">← Back</button></div>`;
}
function mapScreen() {
  const rows = G.map;
  let lines = '';
  rows.forEach((row, r) => {
    if (r >= 9) return;
    row.forEach(node => node.next.forEach(j => {
      const y1 = 96 - r * 9.4, y2 = 96 - (r + 1) * 9.4;
      lines += `<line x1="${node.x}" y1="${y1}" x2="${rows[r + 1][j].x}" y2="${y2}" class="map-line"/>`;
    }));
  });
  const nodes = rows.map((row, r) => row.map((node, i) => {
    const can = reachable(r, i);
    const here = G.pos && G.pos.row === r && G.pos.idx === i;
    return `<button class="map-node kind-${node.kind} ${can ? 'reachable' : ''} ${node.done ? 'done' : ''} ${here ? 'here' : ''}"
      style="left:${node.x}%;bottom:${4 + r * 9.4}%"
      ${can ? `onclick="UI.enterNode(${r},${i})"` : 'disabled'}
      title="Floor ${r + 1}: ${node.kind}">${NODE_ICON[node.kind]}<span>${node.kind}</span></button>`;
  }).join('')).join('');
  return `<div class="screen map-screen">${topBar()}
    <h2 class="map-title">🗺️ The Sunken Sky — choose your path</h2>
    <p class="map-msg">${esc(G.message || '')}</p>
    <div class="map-board"><svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="map-legend">⚔️ Battle &nbsp; 💀 Elite (relic!) &nbsp; ❓ Event &nbsp; 🛒 Shop &nbsp; 🔥 Rest &nbsp; 🎁 Treasure &nbsp; 👑 Boss</div>
  </div>`;
}
function intentHtml(f) {
  const m = f.intent;
  const icon = { attack: '🗡️', block: '🛡️', buff: '💪', debuff: '🌀', venom: '☠️' }[m.kind];
  const n = m.kind === 'attack' ? m.n + f.str : m.n;
  return `<div class="intent-card intent-${m.kind}" title="Next move: ${esc(m.label)}">
    <div class="intent-icon">${icon}</div><div class="intent-n">${n}</div>
    <div class="intent-label">${esc(m.label)}</div></div>`;
}
function foeHtml(f, i) {
  const b = G.battle;
  const pct = Math.max(0, Math.round(100 * f.hp / f.maxHp));
  const floats = b.floaters.filter(x => x.target === f.uid).slice(-3)
    .map(x => `<span class="floater ${x.cls}">${esc(x.text)}</span>`).join('');
  return `<div class="foe ${f.hp <= 0 ? 'dead' : ''} ${b.target === i ? 'targeted' : ''}" onclick="UI.target(${i})">
    ${f.hp > 0 ? intentHtml(f) : ''}
    <div class="foe-art">${f.icon}${floats}</div>
    <div class="foe-name">${esc(f.name)}${f.tier !== 'normal' ? ` <span class="tier">${f.tier.toUpperCase()}</span>` : ''}</div>
    <div class="hpbar"><div class="hpfill foe-fill" style="width:${pct}%"></div>
      <span class="hptext">${Math.max(0, f.hp)}/${f.maxHp}${f.block ? ` · 🛡️${f.block}` : ''}</span></div>
    <div class="status-row">${f.venom ? `<span class="status venom">☠️ Venom ${f.venom}</span>` : ''}
      ${f.weak ? `<span class="status">🌀 Weak ${f.weak}</span>` : ''}
      ${f.vuln ? `<span class="status">🎯 Vuln ${f.vuln}</span>` : ''}
      ${f.str ? `<span class="status">💪 Str ${f.str}</span>` : ''}</div>
  </div>`;
}
function battleScreen() {
  const b = G.battle;
  const pct = Math.max(0, Math.round(100 * G.hp / G.maxHp));
  const floats = b.floaters.filter(x => x.target === 'player').slice(-3)
    .map(x => `<span class="floater ${x.cls}">${esc(x.text)}</span>`).join('');
  const suitChain = ['ember','tide','gale','stone'].map(s =>
    `<span class="suit-pip ${b.suitsThisTurn.includes(s) ? 'lit' : ''}" style="--suit:${SUITS[s].color}" title="${SUITS[s].name}">${SUITS[s].icon}</span>`).join('');
  return `<div class="screen battle-screen">${topBar()}
  <div class="battle-top">
    <div class="hero">
      <div class="hero-art">🧙${floats}</div>
      <div class="foe-name">You, the Skyfarer</div>
      <div class="hpbar big"><div class="hpfill hero-fill" style="width:${pct}%"></div>
        <span class="hptext">❤️ ${Math.max(0, G.hp)}/${G.maxHp}${b.block ? ` · 🛡️ ${b.block} Block` : ''}</span></div>
      <div class="status-row">${b.str ? `<span class="status">💪 Strength ${b.str}</span>` : ''}
        ${b.weak ? `<span class="status">🌀 Weak ${b.weak}</span>` : ''}</div>
      <div class="resonance" title="Play a 2nd card of a lit suit to empower it">✨ Resonance ${suitChain}</div>
    </div>
    <div class="foes">${b.foes.map(foeHtml).join('')}</div>
    <div class="battle-log">${b.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
  </div>
  <div class="battle-bottom">
    <div class="pile" title="Draw pile">🂠<span>${b.drawPile.length}</span><small>Draw</small></div>
    <div class="energy-orb" title="Energy">${b.energy}<small>/${b.maxEnergy} ⚡</small></div>
    <div class="hand">${b.hand.map((inst, i) =>
      cardHtml(inst, { energy: b.energy, key: i + 1, onclick: `UI.playCard(${i})` })).join('') ||
      '<div class="empty-hand">No cards — end your turn (E)</div>'}</div>
    <button class="end-turn" onclick="UI.endTurn()" ${b.busy ? 'disabled' : ''}>End Turn ⏭<small>Turn ${b.turn} · E</small></button>
    <div class="pile" title="Discard pile">🗑️<span>${b.discard.length}</span><small>Discard</small></div>
  </div></div>`;
}
function rewardScreen() {
  const r = G.reward;
  return `<div class="screen panel-screen">${topBar()}
    <h2 class="victory-h">🏆 Victory!</h2>
    <p class="reward-line">You looted <b class="gold-text">🪙 ${r.gold} gold</b>${r.relic ? ` and claimed <b>${r.relic.icon} ${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}.</p>
    ${r.choices.length ? `<h3>Draft a card into your deck:</h3>
    <div class="draft-row">${r.choices.map(id => cardHtml(id, { onclick: `UI.takeReward('${id}')` })).join('')}</div>
    <button class="big-btn" onclick="UI.takeReward(null)">Skip — keep deck lean</button>`
    : `<button class="big-btn primary" onclick="UI.takeReward(null)">Continue ▶</button>`}
  </div>`;
}
function shopScreen() {
  const s = G.shop;
  return `<div class="screen panel-screen">${topBar()}
    <h2>🛒 Sky Market</h2><p class="map-msg">Gold: <b class="gold-text">🪙 ${G.gold}</b></p>
    <div class="draft-row">${s.cards.map((it, i) => `<div class="shop-item">${cardHtml(it.id, { small: true })}
      <button class="buy-btn" ${it.sold ? 'disabled' : ''} onclick="UI.buy('card',${i})">${it.sold ? 'Sold' : `Buy 🪙${it.price}`}</button></div>`).join('')}</div>
    <div class="shop-row">
      ${s.potions.map((it, i) => { const p = POTIONS.find(x => x.id === it.id);
        return `<div class="shop-box">${p.icon} <b>${esc(p.name)}</b><br><small>${esc(p.text)}</small><br>
        <button class="buy-btn" ${it.sold ? 'disabled' : ''} onclick="UI.buy('potion',${i})">${it.sold ? 'Sold' : `Buy 🪙${it.price}`}</button></div>`; }).join('')}
      ${s.relic ? `<div class="shop-box relic-box">${s.relic.icon} <b>${esc(s.relic.name)}</b><br><small>${esc(s.relic.text)}</small><br>
        <button class="buy-btn" ${s.relic.sold ? 'disabled' : ''} onclick="UI.buy('relic',0)">${s.relic.sold ? 'Sold' : `Buy 🪙${s.relic.price}`}</button></div>` : ''}
      <div class="shop-box">✂️ <b>Card Removal</b><br><small>Remove a basic card from your deck.</small><br>
        <button class="buy-btn" ${s.removed ? 'disabled' : ''} onclick="UI.buy('remove',0)">${s.removed ? 'Done' : `🪙${s.removePrice}`}</button></div>
    </div>
    <button class="big-btn primary" onclick="UI.leaveToMap()">Leave Shop ▶</button></div>`;
}
function restScreen() {
  return `<div class="screen panel-screen">${topBar()}
    <h2>🔥 Campfire Rest</h2><p class="map-msg">The aether-winds quiet. ❤️ ${G.hp}/${G.maxHp}</p>
    <div class="choice-row">
      <button class="choice-card" onclick="UI.rest('heal')">🛌<b>Rest</b><span>Heal 24 HP</span></button>
      <button class="choice-card" onclick="UI.rest('upgrade')">⚒️<b>Smith</b><span>Upgrade a random card (+)</span></button>
    </div></div>`;
}
function eventScreen() {
  const e = G.event;
  return `<div class="screen panel-screen">${topBar()}
    <div class="event-icon">${e.icon}</div><h2>${esc(e.title)}</h2>
    <p class="event-text">${esc(e.text)}</p>
    <div class="choice-col">${e.choices.map((c, i) =>
      `<button class="choice-btn" onclick="UI.eventChoice(${i})">${esc(c.label)}</button>`).join('')}</div></div>`;
}
function treasureScreen() {
  const r = G.reward && G.reward.relic;
  return `<div class="screen panel-screen">${topBar()}
    <div class="event-icon">🎁</div><h2>Treasure!</h2>
    ${r ? `<p class="event-text">Inside rests <b>${r.icon} ${esc(r.name)}</b> — ${esc(r.text)}</p>`
        : '<p class="event-text">The chest is empty… you already own every relic!</p>'}
    <button class="big-btn primary" onclick="UI.takeReward(null)">Continue ▶</button></div>`;
}
function endScreen(win) {
  return `<div class="screen panel-screen end-screen">
    <div class="event-icon">${win ? '👑' : '💀'}</div>
    <h2 class="${win ? 'victory-h' : 'defeat-h'}">${win ? 'THE SKY IS YOURS!' : 'YOU HAVE FALLEN'}</h2>
    <p class="event-text">${win
      ? 'Vexalia shatters into a thousand stars. The Sunken Sky rises once more — and every card in your deck sings.'
      : `The aether takes another Skyfarer on floor ${Math.max(1, G.floor)}. Your deck of ${G.deck.length} cards drifts into legend.`}</p>
    <div class="end-stats">🃏 Deck ${G.deck.length} cards · 🏺 ${G.relics.length} relics · 🪙 ${G.gold} gold ·
      Runs ${stats.runs} · Victories ${stats.wins} · Battles won ${stats.battlesWon}</div>
    <div class="title-menu">
      <button class="big-btn primary" onclick="UI.newRun()">▶ &nbsp;New Run</button>
      <button class="big-btn" onclick="UI.goto('title')">🏠 &nbsp;Title Screen</button>
    </div></div>`;
}
function overlayHtml() {
  if (!G.overlay) return '';
  if (G.overlay === 'deck') {
    const sorted = [...G.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="overlay" onclick="if(event.target===this)UI.overlay(null)"><div class="overlay-box">
      <h2>🃏 Your Deck (${G.deck.length})</h2>
      <div class="codex-grid">${sorted.map(d => cardHtml(d, { small: true })).join('')}</div>
      <button class="big-btn primary" onclick="UI.overlay(null)">Close (Esc)</button></div></div>`;
  }
  if (G.overlay === 'settings') {
    return `<div class="overlay" onclick="if(event.target===this)UI.overlay(null)"><div class="overlay-box narrow">
      <h2>⚙️ Settings</h2>
      <label class="setting-row"><span>🔊 Sound effects</span>
        <button class="buy-btn" onclick="UI.toggleSound()">${settings.sound ? 'ON' : 'OFF'}</button></label>
      <label class="setting-row"><span>✨ Animations</span>
        <button class="buy-btn" onclick="UI.toggleAnim()">${settings.anim ? 'ON' : 'OFF'}</button></label>
      <p class="map-msg">Progress, stats and your current run save automatically in this browser.</p>
      <button class="big-btn primary" onclick="UI.overlay(null)">Close (Esc)</button></div></div>`;
  }
  return '';
}
export function render() {
  const app = document.getElementById('app');
  document.body.classList.toggle('no-anim', !settings.anim);
  const screens = { title: titleScreen, howto: howtoScreen, codex: codexScreen, map: mapScreen,
    battle: battleScreen, reward: rewardScreen, shop: shopScreen, rest: restScreen,
    event: eventScreen, treasure: treasureScreen,
    victory: () => endScreen(true), gameover: () => endScreen(false) };
  app.innerHTML = (screens[G.screen] || titleScreen)() + overlayHtml() +
    (G.toast ? `<div class="toast">${esc(G.toast)}</div>` : '');
}

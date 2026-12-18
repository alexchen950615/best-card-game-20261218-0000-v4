// Card catalogue for Aetherfall: 52 original cards in four suits.
// fx keys: dmg, hits, block, draw, energy, heal, venom, weak, vuln, str, gold, exhaust, all
export const SUITS = {
  ember: { name: 'Ember', icon: '🔥', color: '#ff7a45', shape: '▲' },
  tide:  { name: 'Tide',  icon: '💧', color: '#4db8ff', shape: '●' },
  gale:  { name: 'Gale',  icon: '🌀', color: '#7dffb0', shape: '◆' },
  stone: { name: 'Stone', icon: '🪨', color: '#ffd166', shape: '■' },
};
const C = (id, name, suit, cost, rarity, type, icon, text, fx, up) =>
  ({ id, name, suit, cost, rarity, type, icon, text, fx, up: up || {} });

export const CARDS = [
  // --- starter / common attacks ---
  C('ember_strike','Ember Strike','ember',1,'common','attack','🗡️','Deal 7 damage.',{dmg:7},{dmg:10}),
  C('tide_guard','Tide Guard','tide',1,'common','skill','🛡️','Gain 6 Block.',{block:6},{block:9}),
  C('gale_jab','Gale Jab','gale',0,'common','attack','👊','Deal 4 damage. Draw 1.',{dmg:4,draw:1},{dmg:6}),
  C('stone_wall','Stone Wall','stone',1,'common','skill','🧱','Gain 8 Block.',{block:8},{block:12}),
  C('spark_bolt','Spark Bolt','ember',1,'common','attack','⚡','Deal 9 damage.',{dmg:9},{dmg:13}),
  C('ripple','Ripple','tide',0,'common','skill','🌊','Gain 4 Block. Draw 1.',{block:4,draw:1},{block:7}),
  C('tailwind','Tailwind','gale',1,'common','skill','🍃','Draw 2 cards.',{draw:2},{draw:3}),
  C('pebble_toss','Pebble Toss','stone',0,'common','attack','🎯','Deal 5 damage.',{dmg:5},{dmg:8}),
  C('cinder_cut','Cinder Cut','ember',1,'common','attack','🔪','Deal 6 damage. Apply 2 Venom.',{dmg:6,venom:2},{dmg:8,venom:3}),
  C('mist_veil','Mist Veil','tide',1,'common','skill','🌫️','Gain 5 Block. Enemy Weak 1.',{block:5,weak:1},{block:8,weak:2}),
  C('quickstep','Quickstep','gale',0,'common','skill','👟','Gain 3 Block. Draw 1.',{block:3,draw:1},{block:6}),
  C('iron_skin','Iron Skin','stone',1,'common','power','🦾','Gain 1 Strength.',{str:1},{str:2}),
  C('flame_arc','Flame Arc','ember',2,'common','attack','☄️','Deal 14 damage.',{dmg:14},{dmg:19}),
  C('healing_rain','Healing Rain','tide',1,'common','skill','🌧️','Heal 6 HP. Exhaust.',{heal:6,exhaust:1},{heal:10}),
  C('double_gust','Double Gust','gale',1,'common','attack','💨','Deal 4 damage twice.',{dmg:4,hits:2},{dmg:6}),
  C('boulder','Boulder Drop','stone',2,'common','attack','🪨','Deal 13 damage.',{dmg:13},{dmg:18}),
  // --- uncommon ---
  C('venom_fang','Venom Fang','ember',1,'uncommon','attack','🐍','Deal 5 damage. Apply 4 Venom.',{dmg:5,venom:4},{dmg:7,venom:6}),
  C('frost_bite','Frost Bite','tide',1,'uncommon','attack','❄️','Deal 7 damage. Enemy Weak 2.',{dmg:7,weak:2},{dmg:10,weak:3}),
  C('cyclone','Cyclone','gale',2,'uncommon','attack','🌪️','Deal 6 damage to ALL enemies twice.',{dmg:6,hits:2,all:1},{dmg:8}),
  C('aegis','Aegis of Dawn','stone',2,'uncommon','skill','🌅','Gain 14 Block.',{block:14},{block:19}),
  C('ignite','Ignite','ember',1,'uncommon','power','🔥','Gain 2 Strength. Exhaust.',{str:2,exhaust:1},{str:3}),
  C('deep_current','Deep Current','tide',1,'uncommon','skill','🐚','Draw 2. Gain 1 Energy.',{draw:2,energy:1},{draw:3}),
  C('sky_dancer','Sky Dancer','gale',1,'uncommon','attack','🩰','Deal 3 damage 3 times.',{dmg:3,hits:3},{dmg:4}),
  C('quake','Quake','stone',2,'uncommon','attack','🌋','Deal 10 damage to ALL. Vulnerable 1.',{dmg:10,all:1,vuln:1},{dmg:14,vuln:2}),
  C('pyre_blast','Pyre Blast','ember',2,'uncommon','attack','💥','Deal 18 damage. Exhaust.',{dmg:18,exhaust:1},{dmg:25}),
  C('undertow','Undertow','tide',1,'uncommon','attack','🪝','Deal 8 damage. Vulnerable 2.',{dmg:8,vuln:2},{dmg:11,vuln:3}),
  C('second_wind','Second Wind','gale',1,'uncommon','skill','🌬️','Gain 2 Energy. Exhaust.',{energy:2,exhaust:1},{energy:3}),
  C('granite_heart','Granite Heart','stone',1,'uncommon','power','💎','Gain 1 Strength. Gain 6 Block.',{str:1,block:6},{str:2,block:9}),
  C('ember_rain','Ember Rain','ember',2,'uncommon','attack','🌠','Deal 7 damage to ALL enemies.',{dmg:7,all:1},{dmg:10}),
  C('tidal_surge','Tidal Surge','tide',2,'uncommon','attack','🔱','Deal 12 damage. Draw 1.',{dmg:12,draw:1},{dmg:16,draw:2}),
  C('razor_wind','Razor Wind','gale',1,'uncommon','attack','🪁','Deal 8 damage. Draw 1.',{dmg:8,draw:1},{dmg:12}),
  C('fortify','Fortify','stone',0,'uncommon','skill','🏰','Gain 5 Block. Gain 5 gold.',{block:5,gold:5},{block:9,gold:9}),
  // --- rare ---
  C('solar_flare','Solar Flare','ember',3,'rare','attack','☀️','Deal 26 damage to ALL enemies.',{dmg:26,all:1},{dmg:34}),
  C('leviathan','Leviathan Call','tide',3,'rare','attack','🐋','Deal 22 damage. Heal 8 HP.',{dmg:22,heal:8},{dmg:28,heal:12}),
  C('tempest','Tempest Crown','gale',2,'rare','power','👑','Gain 2 Strength. Draw 2.',{str:2,draw:2},{str:3,draw:3}),
  C('mountain_fall','Mountain Fall','stone',3,'rare','attack','🏔️','Deal 30 damage.',{dmg:30},{dmg:40}),
  C('phoenix','Phoenix Rebirth','ember',2,'rare','skill','🐦‍🔥','Heal 14 HP. Gain 8 Block. Exhaust.',{heal:14,block:8,exhaust:1},{heal:20,block:12}),
  C('abyssal_grasp','Abyssal Grasp','tide',2,'rare','attack','🦑','Apply 9 Venom. Enemy Weak 2.',{venom:9,weak:2},{venom:13,weak:3}),
  C('thousand_cuts','Thousand Cuts','gale',2,'rare','attack','✂️','Deal 2 damage 6 times.',{dmg:2,hits:6},{dmg:3}),
  C('diamond_aegis','Diamond Aegis','stone',2,'rare','skill','🔷','Gain 22 Block. Draw 1.',{block:22,draw:1},{block:30,draw:2}),
  C('inferno_heart','Inferno Heart','ember',1,'rare','power','❤️‍🔥','Gain 3 Strength. Exhaust.',{str:3,exhaust:1},{str:4}),
  C('moonwell','Moonwell','tide',1,'rare','skill','🌙','Draw 3. Gain 1 Energy. Exhaust.',{draw:3,energy:1,exhaust:1},{draw:4}),
  C('starfall','Starfall','gale',3,'rare','attack','⭐','Deal 16 damage to ALL. Draw 1.',{dmg:16,all:1,draw:1},{dmg:22}),
  C('worldroot','Worldroot','stone',2,'rare','power','🌳','Gain 2 Strength. Heal 6 HP.',{str:2,heal:6},{str:3,heal:10}),
  // --- extra flavour / build-around ---
  C('gilded_strike','Gilded Strike','ember',1,'uncommon','attack','🪙','Deal 8 damage. Gain 8 gold.',{dmg:8,gold:8},{dmg:11,gold:12}),
  C('siren_song','Siren Song','tide',1,'uncommon','skill','🧜','Enemy Weak 2 and Vulnerable 2.',{weak:2,vuln:2},{weak:3,vuln:3}),
  C('feather_blade','Feather Blade','gale',0,'uncommon','attack','🪶','Deal 6 damage.',{dmg:6},{dmg:9}),
  C('runestone','Runestone','stone',1,'uncommon','skill','🗿','Gain 7 Block. Draw 1.',{block:7,draw:1},{block:11}),
  C('wildfire','Wildfire','ember',2,'rare','attack','🧨','Deal 9 damage to ALL. Venom 3 to all.',{dmg:9,all:1,venom:3},{dmg:12,venom:5}),
  C('glacier','Glacier','tide',2,'rare','skill','🧊','Gain 16 Block. Enemy Weak 2.',{block:16,weak:2},{block:22,weak:3}),
  C('aurora','Aurora Veil','gale',1,'rare','skill','🌌','Gain 10 Block. Draw 2. Exhaust.',{block:10,draw:2,exhaust:1},{block:15,draw:3}),
  C('obsidian_edge','Obsidian Edge','stone',1,'rare','attack','🖤','Deal 11 damage. Vulnerable 1.',{dmg:11,vuln:1},{dmg:15,vuln:2}),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['ember_strike','ember_strike','ember_strike','ember_strike','spark_bolt',
  'tide_guard','tide_guard','tide_guard','stone_wall','gale_jab'];
export function cardFx(card, upgraded) {
  return upgraded ? { ...card.fx, ...card.up } : { ...card.fx };
}
export function upgradedText(card) {
  const fx = cardFx(card, true), parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ' ×' + fx.hits : ''}${fx.all ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.venom) parts.push(`Venom ${fx.venom}.`);
  if (fx.weak) parts.push(`Weak ${fx.weak}.`);
  if (fx.vuln) parts.push(`Vulnerable ${fx.vuln}.`);
  if (fx.str) parts.push(`Strength +${fx.str}.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

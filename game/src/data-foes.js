// Enemies, relics, potions and events for Aetherfall.
// Enemy moves: {kind:'attack'|'block'|'buff'|'debuff'|'venom', n, label}
const E = (id, name, icon, hp, tier, moves) => ({ id, name, icon, hp, tier, moves });
export const ENEMIES = [
  E('cinder_imp','Cinder Imp','👺',30,'normal',[{kind:'attack',n:7,label:'Scratch'},{kind:'attack',n:9,label:'Ember Bite'},{kind:'buff',n:2,label:'Stoke Flames'}]),
  E('mire_sprite','Mire Sprite','🧚',26,'normal',[{kind:'attack',n:6,label:'Splash'},{kind:'debuff',n:1,label:'Dizzy Mist'},{kind:'attack',n:8,label:'Whirlpool'}]),
  E('rust_golem','Rust Golem','🤖',44,'normal',[{kind:'attack',n:10,label:'Iron Fist'},{kind:'block',n:10,label:'Plating'},{kind:'attack',n:12,label:'Slam'}]),
  E('thorn_wolf','Thorn Wolf','🐺',34,'normal',[{kind:'attack',n:8,label:'Bite'},{kind:'attack',n:6,label:'Double Snap'},{kind:'buff',n:2,label:'Howl'}]),
  E('glass_serpent','Glass Serpent','🐍',32,'normal',[{kind:'venom',n:3,label:'Venom Spit'},{kind:'attack',n:8,label:'Coil Strike'},{kind:'attack',n:10,label:'Shatter Fang'}]),
  E('storm_raven','Storm Raven','🐦‍⬛',28,'normal',[{kind:'attack',n:7,label:'Dive'},{kind:'debuff',n:1,label:'Shriek'},{kind:'attack',n:11,label:'Lightning Peck'}]),
  E('bog_brute','Bog Brute','🧌',52,'normal',[{kind:'attack',n:12,label:'Club'},{kind:'attack',n:9,label:'Mud Throw'},{kind:'block',n:12,label:'Thick Hide'}]),
  E('ember_knight','Ember Knight','♞',58,'normal',[{kind:'attack',n:11,label:'Flame Slash'},{kind:'block',n:12,label:'Shield Wall'},{kind:'attack',n:14,label:'Cinder Charge'}]),
  E('frost_witch','Frost Witch','🧙‍♀️',46,'normal',[{kind:'attack',n:10,label:'Ice Shard'},{kind:'debuff',n:2,label:'Chill'},{kind:'venom',n:4,label:'Frostbite Curse'}]),
  E('void_acolyte','Void Acolyte','🦹',48,'normal',[{kind:'attack',n:11,label:'Void Bolt'},{kind:'buff',n:3,label:'Dark Pact'},{kind:'attack',n:13,label:'Soul Rend'}]),
  E('golden_sentinel','Golden Sentinel','🗽',78,'elite',[{kind:'attack',n:14,label:'Golden Spear'},{kind:'block',n:16,label:'Aegis Protocol'},{kind:'attack',n:17,label:'Judgement'}]),
  E('kraken_spawn','Kraken Spawn','🦑',84,'elite',[{kind:'attack',n:13,label:'Tentacle Lash'},{kind:'venom',n:5,label:'Ink Venom'},{kind:'attack',n:16,label:'Crush'}]),
  E('ash_dragon','Ash Dragon','🐉',92,'elite',[{kind:'attack',n:15,label:'Ash Breath'},{kind:'buff',n:3,label:'Wingbeat'},{kind:'attack',n:18,label:'Tail Sweep'}]),
  E('sky_tyrant','Vexalia, Sky Tyrant','👑',122,'boss',[{kind:'attack',n:15,label:'Starfall Edict'},{kind:'block',n:16,label:'Celestial Guard'},{kind:'venom',n:4,label:'Withering Gaze'},{kind:'attack',n:19,label:'Aether Nova'},{kind:'buff',n:3,label:'Crown of Storms'}]),
];
export const RELICS = [
  { id:'ember_heart', name:'Ember Heart', icon:'❤️‍🔥', text:'Start each battle with 1 Strength.' },
  { id:'tide_pearl', name:'Tide Pearl', icon:'🦪', text:'Draw 1 extra card on turn 1.' },
  { id:'gale_boots', name:'Gale Boots', icon:'🥾', text:'Gain 1 Energy on turn 1.' },
  { id:'stone_bulwark', name:'Stone Bulwark', icon:'🛡️', text:'Start each battle with 8 Block.' },
  { id:'venom_vial', name:'Venom Vial', icon:'🧪', text:'Enemies start with 3 Venom.' },
  { id:'golden_compass', name:'Golden Compass', icon:'🧭', text:'Gain 30% more gold from battles.' },
  { id:'phoenix_feather', name:'Phoenix Feather', icon:'🪶', text:'Once per run, revive at 30% HP instead of dying.' },
  { id:'aether_lens', name:'Aether Lens', icon:'🔭', text:'Card rewards offer 4 choices instead of 3.' },
  { id:'war_drum', name:'War Drum', icon:'🥁', text:'Resonance bonus is doubled.' },
  { id:'moon_chalice', name:'Moon Chalice', icon:'🍷', text:'Heal 4 HP after every battle.' },
  { id:'iron_ration', name:'Iron Rations', icon:'🍞', text:'Resting heals 15 extra HP.' },
  { id:'star_chart', name:'Star Chart', icon:'🗺️', text:'Gain 10 max HP now and heal 10.' },
  { id:'lucky_coin', name:'Lucky Coin', icon:'🪙', text:'Shop prices are 25% cheaper.' },
  { id:'storm_bell', name:'Storm Bell', icon:'🔔', text:'Every 3rd card each turn deals +4 damage.' },
];
export const POTIONS = [
  { id:'heal', name:'Healing Draught', icon:'🧴', text:'Heal 18 HP.', price:40 },
  { id:'energy', name:'Aether Tonic', icon:'⚗️', text:'Gain 2 Energy.', price:35 },
  { id:'block', name:'Stone Skin Oil', icon:'🫙', text:'Gain 16 Block.', price:35 },
  { id:'fire', name:'Fire Flask', icon:'🍾', text:'Deal 18 damage to target enemy.', price:45 },
  { id:'draw', name:'Clarity Elixir', icon:'💠', text:'Draw 3 cards.', price:40 },
  { id:'strength', name:'Giant\'s Brew', icon:'🍺', text:'Gain 2 Strength.', price:55 },
];
export const EVENTS = [
  { id:'shrine', icon:'⛩️', title:'Shrine of the Four Winds',
    text:'Four braziers burn in four colours. An offering bowl waits, humming with aether.',
    choices:[
      { label:'Offer 40 gold — gain a random relic', needGold:40, fx:{gold:-40, relic:1} },
      { label:'Pray — heal 14 HP', fx:{heal:14} },
      { label:'Take the offerings — gain 60 gold, lose 8 HP', fx:{gold:60, hp:-8} },
    ] },
  { id:'merchant', icon:'🎭', title:'The Masked Peddler',
    text:'"Cards, cures, curiosities!" the peddler cries from beneath a porcelain mask.',
    choices:[
      { label:'Buy a rare card for 70 gold', needGold:70, fx:{gold:-70, rareCard:1} },
      { label:'Buy a potion for 30 gold', needGold:30, fx:{gold:-30, potion:1} },
      { label:'Walk away', fx:{} },
    ] },
  { id:'fountain', icon:'⛲', title:'Fountain of Echoes',
    text:'The water repeats your name in a voice you almost recognise.',
    choices:[
      { label:'Drink deeply — heal 22 HP', fx:{heal:22} },
      { label:'Bottle it — gain a Healing Draught', fx:{potionId:'heal'} },
      { label:'Toss a coin — gain 10 max HP, pay 30 gold', needGold:30, fx:{gold:-30, maxhp:10} },
    ] },
  { id:'forge', icon:'⚒️', title:'Abandoned Sky-Forge',
    text:'The anvil is still warm. Someone left in a hurry — or was taken.',
    choices:[
      { label:'Upgrade a random card', fx:{upgradeRandom:1} },
      { label:'Forge armour — gain 12 max HP', fx:{maxhp:12} },
      { label:'Search the ash — gain 55 gold', fx:{gold:55} },
    ] },
  { id:'oracle', icon:'🔮', title:'The Blind Oracle',
    text:'"I see a crown, a fall, and a hand of fire," she whispers. "Choose."',
    choices:[
      { label:'Accept the vision — gain a rare card, lose 6 HP', fx:{rareCard:1, hp:-6} },
      { label:'Ask for luck — gain 45 gold', fx:{gold:45} },
      { label:'Leave quietly — heal 8 HP', fx:{heal:8} },
    ] },
];

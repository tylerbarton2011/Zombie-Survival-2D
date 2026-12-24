/* Map bosses: 4 per map (waves 10, 20, 30, 40), each with its own model (mapbosses_art.js) and its own powers.
   The host runs every power. Ground effects live in game.hz (hazards) and are sent to co-op players in the snapshot. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const MB = (ZS.MapBoss = {});

  // ---------------------------------------------------------------- definitions
  // id, name, hp, speed, dmg, radius, coins, score
  const Z = C.ZOMBIES;
  const add = (id, name, hp, speed, dmg, radius, coins, score) => { Z[id] = { name, hp, speed, dmg, radius, coins, score, boss: true, mapboss: true }; };
  add('pine1', 'Old Mossback', 2100, 19, 28, 13, [160, 200], 1000);
  add('pine2', 'Hollow Stag', 3100, 25, 30, 13, [240, 300], 2000);
  add('pine3', 'Hive Matron', 4300, 17, 32, 12, [320, 400], 3000);
  add('pine4', 'The Heartwood', 5800, 14, 40, 15, [420, 520], 4000);
  add('town1', 'Sludge Warden', 2200, 18, 28, 13, [160, 200], 1000);
  add('town2', 'Hazmat Hulk', 3200, 20, 31, 14, [240, 300], 2000);
  add('town3', 'Rot Surgeon', 4200, 25, 34, 11, [320, 400], 3000);
  add('town4', 'Patient Null', 5900, 20, 40, 14, [420, 520], 4000);
  add('waste1', 'Cinder Colossus', 2300, 19, 30, 14, [170, 210], 1100);
  add('waste2', 'Blast Sapper', 3000, 27, 30, 11, [250, 310], 2100);
  add('waste3', 'Ashen Chaplain', 4400, 20, 33, 12, [330, 410], 3100);
  add('waste4', 'The Crater King', 6200, 16, 42, 16, [440, 540], 4200);
  add('farm1', 'Hay-Bale Hank', 2000, 19, 27, 14, [150, 190], 900);
  add('farm2', 'Scarecrow King', 2900, 22, 29, 12, [230, 290], 1900);
  add('farm3', 'Combine Harvester', 4200, 18, 34, 16, [320, 400], 3000);
  add('farm4', 'The Silo Beast', 5600, 15, 40, 16, [420, 520], 4000);
  add('frost1', 'Icicle Brute', 2200, 18, 29, 14, [160, 200], 1000);
  add('frost2', 'Blizzard Stalker', 3000, 29, 30, 12, [240, 300], 2000);
  add('frost3', 'Frost Wraith', 4300, 22, 33, 11, [320, 400], 3000);
  add('frost4', 'Permafrost Titan', 6000, 14, 42, 17, [430, 530], 4100);
  add('metro1', 'Sewer Leech', 2300, 20, 30, 13, [170, 210], 1100);
  add('metro2', 'Tunnel Whisperer', 3100, 24, 31, 12, [250, 310], 2100);
  add('metro3', 'Flood Warden', 4400, 18, 35, 14, [330, 410], 3100);
  add('metro4', 'The Blind King', 6100, 21, 43, 14, [440, 540], 4200);
  // Story mode boss (Chapter 1): a riot police officer, bigger than any normal zombie, with a shield dash.
  add('riot', 'Riot Police Officer', 800, 20, 30, 14, [0, 0], 1500);
  // Story mode boss (Chapter 2): Cinder, the last trooper of an army burn team, with a flamethrower.
  add('cinder', 'Cinder', 1300, 21, 30, 14, [0, 0], 2500);
  // Story mode boss (Part 2, Chapter 1): Mr. Hargrove, the farmer next door, with his scythe.
  add('harvester', 'The Harvester', 1500, 19, 32, 15, [0, 0], 3000);
  // Story mode (Part 2, Chapter 3): Patient Zero, the first infected.
  add('patientzero', 'Patient Zero', 3600, 25, 38, 17, [0, 0], 6000);
  // Story mode (Part 2, Chapter 2): the facility's infected guards and their commander, Warden Kessler.
  add('warden', 'Warden Kessler', 2200, 21, 34, 15, [0, 0], 3500);
  Z.guard = { name: 'Infected Guard', hp: 90, speed: 33, dmg: 15, radius: 6.5, coins: [0, 0], score: 160 };
  // Story mode (Chapter 2): the smaller flamethrower troopers who arrive with Cinder.
  Z.burner = { name: 'Burn Trooper', hp: 200, speed: 32, dmg: 12, radius: 6, coins: [0, 0], score: 150 };
  // Helper monsters the bosses create.
  Z.pod = { name: 'Sap Pod', hp: 160, speed: 0, dmg: 0, radius: 6, coins: [6, 10], score: 25 };
  Z.decoy = { name: 'Scarecrow Decoy', hp: 130, speed: 24, dmg: 18, radius: 11, coins: [4, 8], score: 20 };
  Z.nullling = { name: 'Null Splinter', hp: 200, speed: 36, dmg: 14, radius: 6.5, coins: [4, 8], score: 30 };

  C.MAP_BOSSES = {
    forest: { 10: 'pine1', 20: 'pine2', 30: 'pine3', 40: 'pine4' },
    town: { 10: 'town1', 20: 'town2', 30: 'town3', 40: 'town4' },
    waste: { 10: 'waste1', 20: 'waste2', 30: 'waste3', 40: 'waste4' },
    farm: { 10: 'farm1', 20: 'farm2', 30: 'farm3', 40: 'farm4' },
    frost: { 10: 'frost1', 20: 'frost2', 30: 'frost3', 40: 'frost4' },
    metro: { 10: 'metro1', 20: 'metro2', 30: 'metro3', 40: 'metro4' },
  };
  // Which boss arrives on this wave of this map (mid-bosses on waves 5, 15, 25, 35, 45 and the wave 50 finale are shared).
  C.bossFor = (wave, mapId) => { const m = C.MAP_BOSSES[mapId]; return (m && m[wave]) || C.BOSS_WAVES[wave] || null; };

  const SL = (id, tag, abil, moves, extra) => { C.BOSSES[id] = Object.assign({ tag, abil, moves, custom: true, minions: [], shock: null }, extra || {}); };
  SL('riot', 'Dashes at you behind a riot shield and slams down with his baton', ['dash', 'bash'], {
    dash: { type: 'charge', spd: 330, wind: 0.9, wide: 6, text: 'SHIELD CHARGE!' },
    bash: { type: 'slam', r: 80, f: 0.3, wind: 1.1, col: '#7ab8e0' } });
  SL('cinder', 'Burn team trooper. Sweeps a cone of flame, rushes you leaving fire behind him and sets the ground alight', ['flame', 'fuel', 'ignite'], {
    flame: { type: 'fan', n: 7, spread: 0.85, spd: 230, r: 5, f: 0.25, st: 'fireball', life: 0.7, maxd: 190, cone: 175, wind: 0.8, text: 'FLAMETHROWER!', tc: '#ff9a2a' },
    fuel: { type: 'charge', trail: 'fire', spd: 300, wind: 1.0, text: 'FUEL RUSH!' },
    ignite: { type: 'spots', pat: 'player', n: 4, rad: 95, rr: 24, persist: 5, tick: 0.5, f: 0.2, bf: 0.4, st: 'fire', wind: 1.0, step: 0.15, text: 'IGNITE!', tc: '#ff9a2a' } }, { enrage: 0.35 });
  SL('harvester', 'Swings a huge scythe in a wide arc, rolls hay bales at you and stomps the ground', ['sweep', 'bales', 'stomp'], {
    sweep: { type: 'sweep', r: 110, half: 0.95, f: 0.9, wind: 1.0, text: 'HARVEST!', tc: '#e8c040' },
    bales: { type: 'fan', n: 3, spread: 0.55, spd: 120, r: 13, f: 0.7, st: 'bale', life: 3.5, stay: 1, once: 1, knock: 150, wind: 1.0, text: 'ROLLING BALES!', tc: '#e8c860' },
    stomp: { type: 'slam', r: 140, f: 0.3, wind: 1.3, col: '#e8c860' } }, { enrage: 0.35 });
  SL('warden', 'Facility commander. Fires a spread of flechettes, charges through anything and stomps a stun shockwave', ['flechettes', 'rush', 'stun'], {
    flechettes: { type: 'fan', n: 6, spread: 0.7, spd: 230, r: 3, f: 0.45, st: 'scalpel', life: 1.6, wind: 0.8, text: 'SUPPRESSING FIRE!', tc: '#cfd4d8' },
    rush: { type: 'charge', spd: 320, wind: 0.9, wide: 7, text: 'BREACH CHARGE!' },
    stun: { type: 'slam', r: 120, f: 0.3, wind: 1.1, col: '#9ad0ff' } }, { enrage: 0.35 });
  SL('patientzero', 'The first infected. Lunges across the arena, spits waves of toxic bile and screams a shockwave that throws you back', ['lunge', 'bile', 'scream'], {
    lunge: { type: 'charge', spd: 340, wind: 0.8, wide: 8, text: 'PATIENT ZERO LUNGES!' },
    bile: { type: 'fan', n: 7, spread: 1.0, spd: 160, r: 8, f: 0.5, st: 'acid', life: 2.4, wind: 0.9, text: 'TOXIC BILE!', tc: '#9aff6a' },
    scream: { type: 'slam', r: 170, f: 0.3, wind: 1.2, col: '#9aff6a' } }, { enrage: 0.4 });
  // ---- Pine Hollow
  SL('pine1', 'Roots burst from the ground in a line and a ground slam', ['roots', 'slam'], {
    roots: { type: 'spots', pat: 'line', n: 7, rr: 15, step: 0.1, wind: 0.9, f: 0.8, st: 'root', text: 'ROOTS!', tc: '#8acf5a' },
    slam: { type: 'slam', r: 150, f: 0.33, wind: 1.4, col: '#8acf5a' } });
  SL('pine2', 'Charges and leaves thorn brambles, fires thorn volleys', ['gore', 'thorns'], {
    gore: { type: 'charge', trail: 'bramble', wind: 1.1, text: 'GORE CHARGE!' },
    thorns: { type: 'fan', n: 5, spread: 0.9, spd: 135, r: 4, f: 0.55, st: 'thorn', life: 2.2, wind: 0.9, text: 'THORNS!', tc: '#c0a060' } });
  SL('pine3', 'Sends chasing bee swarms and floods the ground with sticky honey', ['bees', 'honey'], {
    bees: { type: 'fan', n: 3, spread: 0.8, spd: 62, r: 7, f: 0.3, st: 'bee', home: 1.7, life: 6, stay: 1, tick: 0.6, wind: 0.9, text: 'SWARM!', tc: '#f2c230' },
    honey: { type: 'spots', pat: 'selfring', n: 6, rad: 62, rr: 24, persist: 6, tick: 0.6, f: 0.15, slow: 2, st: 'honey', wind: 0.9, text: 'HONEY!', tc: '#f2c230' } });
  SL('pine4', 'Grows healing sap pods, closes rings of roots round you and slams', ['pods', 'rootring', 'slam'], {
    pods: { type: 'pods', n: 3, wind: 1.2, text: 'SAP PODS!', tc: '#8acf5a', cd: [9, 12] },
    rootring: { type: 'spots', pat: 'rings', rads: [100, 62, 26], n: 8, rr: 15, ringStep: 0.35, wind: 1.2, f: 0.8, st: 'root', text: 'ROOT RINGS!', tc: '#8acf5a' },
    slam: { type: 'slam', r: 190, rings: 2, f: 0.33, wind: 1.5, col: '#8acf5a' } }, { enrage: 0.35 });
  // ---- Ashbury
  SL('town1', 'Leaves growing toxic sludge pools and sends a sludge wave', ['puddles', 'sludgewave'], {
    puddles: { type: 'spots', pat: 'player', n: 3, rad: 70, rr: 26, persist: 7, tick: 0.5, f: 0.2, slow: 1.5, st: 'puddle', wind: 0.9, text: 'SLUDGE!', tc: '#9ce048', grow: 1 },
    sludgewave: { type: 'slam', r: 170, slow: 2.5, wind: 1.3, col: '#9ce048', f: 0.33 } });
  SL('town2', 'Lobs gas canisters that burst into clouds and charges', ['canisters', 'charge'], {
    canisters: { type: 'spots', pat: 'player', n: 3, rad: 80, rr: 38, persist: 5, tick: 0.5, f: 0.22, bf: 0.5, st: 'gas', wind: 1.0, text: 'GAS!', tc: '#d8e040' },
    charge: { type: 'charge', wind: 1.1, text: 'CHARGING!' } });
  SL('town3', 'Hooks and drags you in, then fires a fan of scalpels', ['hook', 'scalpels'], {
    hook: { type: 'pull', single: true, r: 280, t: 0.55, spd: 280, rr: 44, f: 0.9, wind: 1.0, text: 'THE HOOK!', tc: '#cfd4d8' },
    scalpels: { type: 'fan', n: 5, spread: 0.8, spd: 210, r: 3, f: 0.5, st: 'scalpel', life: 1.8, wind: 0.8, text: 'SCALPELS!', tc: '#cfd4d8' } });
  SL('town4', 'Splits into smaller copies when hurt, spits acid and sends a plague nova', ['spit', 'plague'], {
    spit: { type: 'fan', n: 7, spread: 1.5, spd: 118, r: 4, f: 0.45, st: 'acid', life: 2, wind: 0.9, text: 'ACID!', tc: '#9ae040', onEnd: { st: 'puddle', rr: 14, persist: 3, tick: 0.5, f: 0.15, slow: 1 } },
    plague: { type: 'slam', r: 230, rings: 2, slow: 2.5, wind: 1.5, col: '#a0ff30', f: 0.3 } }, { enrage: 0.3 });
  // ---- Ground Zero
  SL('waste1', 'Charges leaving a trail of fire and hurls fireballs', ['firerun', 'fireballs'], {
    firerun: { type: 'charge', trail: 'fire', wind: 1.0, text: 'BURNING RUSH!' },
    fireballs: { type: 'fan', n: 3, spread: 0.55, spd: 108, r: 6, f: 0.6, st: 'fireball', life: 2.6, wind: 1.0, text: 'FIREBALLS!', tc: '#ff9a2a', onEnd: { st: 'fire', rr: 26, persist: 4, tick: 0.5, f: 0.2, bf: 0.4 } } });
  SL('waste2', 'Lays hidden mines and throws a satchel charge, keeps its distance', ['mines', 'satchel'], {
    mines: { type: 'spots', pat: 'self', n: 5, rad: 110, mine: 1, rr: 15, br: 34, persist: 25, f: 1.0, st: 'mine', wind: 0.6, text: 'MINES!', tc: '#ffd040', cd: [5, 7] },
    satchel: { type: 'spots', pat: 'player', n: 1, rad: 0, rr: 52, bf: 1.0, st: 'satchel', wind: 1.2, text: 'SATCHEL!', tc: '#ffd040' } }, { kite: 110 });
  SL('waste3', 'Calls pillars of fire and closing rings of flame', ['pillars', 'litany'], {
    pillars: { type: 'spots', pat: 'player', n: 4, rad: 55, rr: 20, f: 0.8, st: 'pillar', wind: 1.0, step: 0.18, text: 'FLAMES!', tc: '#ff9a2a' },
    litany: { type: 'spots', pat: 'rings', rads: [92, 62, 32], n: 8, rr: 20, ringStep: 0.4, f: 0.8, st: 'pillar', wind: 1.1, text: 'LITANY!', tc: '#ff9a2a' } });
  SL('waste4', 'Pulls you in before a crater blast, rains meteors and slams', ['quake', 'meteors', 'slam'], {
    quake: { type: 'pull', r: 240, t: 1.3, spd: 95, rr: 110, f: 1.0, wind: 1.3, text: 'QUAKE!', tc: '#ff7a18' },
    meteors: { type: 'spots', pat: 'player', n: 6, rad: 110, rr: 28, f: 0.9, st: 'meteor', wind: 1.1, step: 0.2, text: 'METEORS!', tc: '#ff7a18' },
    slam: { type: 'slam', r: 200, f: 0.33, wind: 1.4, col: '#ff9a2a' } }, { enrage: 0.35 });
  // ---- Sunset Farm
  SL('farm1', 'Rolls huge hay bales at you and stomps', ['bales', 'stomp'], {
    bales: { type: 'fan', n: 3, spread: 0.5, spd: 120, r: 13, f: 0.8, st: 'bale', life: 3.5, stay: 1, once: 1, knock: 150, wind: 1.0, text: 'ROLLING BALES!', tc: '#e8c860' },
    stomp: { type: 'slam', r: 150, f: 0.33, wind: 1.3, col: '#e8c860' } });
  SL('farm2', 'Makes scarecrow decoys and swaps places, throws crows', ['decoys', 'crows'], {
    decoys: { type: 'swap', n: 3, wind: 1.0, text: 'WHICH ONE?', tc: '#e8c860' },
    crows: { type: 'fan', n: 5, spread: 1.1, spd: 195, r: 3, f: 0.45, st: 'crowshot', life: 1.6, wind: 0.8, text: 'CROWS!', tc: '#cfcfd8' } });
  SL('farm3', 'Cuts a wide arc and charges down lanes', ['sweep', 'lanes'], {
    sweep: { type: 'sweep', r: 105, half: 0.95, f: 1.0, wind: 1.0, text: 'HARVEST!', tc: '#e8c040' },
    lanes: { type: 'charge', n: 2, wide: 6, wind: 1.0, text: 'LANE CHARGE!' } });
  SL('farm4', 'Crows dive-bomb marked spots and a grain storm blinds you', ['dive', 'grain'], {
    dive: { type: 'spots', pat: 'player', n: 6, rad: 90, rr: 16, f: 0.65, st: 'dive', wind: 1.1, step: 0.12, text: 'CROWS!', tc: '#cfcfd8' },
    grain: { type: 'grain', r: 140, f: 0.3, t: 4, wind: 1.1, text: 'GRAIN STORM!', tc: '#e8b030' } }, { enrage: 0.35 });
  // ---- Frostbite Yard
  SL('frost1', 'Icicles fall on marked spots and a freezing slam', ['icicles', 'slam'], {
    icicles: { type: 'spots', pat: 'player', n: 7, rad: 100, rr: 15, f: 0.7, st: 'ice', wind: 1.1, step: 0.1, text: 'ICICLES!', tc: '#a8e0ff' },
    slam: { type: 'slam', r: 165, slow: 1.2, f: 0.33, wind: 1.4, col: '#a8e0ff' } });
  SL('frost2', 'Leaves slowing cold zones and pounces', ['cold', 'dash'], {
    cold: { type: 'spots', pat: 'player', n: 3, rad: 80, rr: 40, persist: 8, tick: 0.5, f: 0.12, slow: 2, st: 'cold', wind: 0.9, text: 'WHITEOUT!', tc: '#a8e0ff' },
    dash: { type: 'charge', spd: 340, wind: 0.8, text: 'POUNCE!' } });
  SL('frost3', 'Freezes you in place and fires frost shards', ['freeze', 'shards'], {
    freeze: { type: 'freeze', r: 210, t: 1.3, wind: 1.3, text: 'FREEZING!', tc: '#7ae0ff' },
    shards: { type: 'fan', n: 7, spread: 1.4, spd: 150, r: 3, f: 0.45, st: 'shard', slow: 1.5, life: 1.9, wind: 0.9, text: 'SHARDS!', tc: '#7ae0ff' } });
  SL('frost4', 'Ice walls close in on you, slams and calls frozen runners', ['walls', 'slam', 'summon'], {
    walls: { type: 'closing', r0: 240, r1: 140, t: 6, f: 0.3, wind: 1.2, text: 'ICE WALLS!', tc: '#a8e0ff', cd: [10, 12] },
    slam: { type: 'slam', r: 200, rings: 2, f: 0.33, wind: 1.4, col: '#a8e0ff' },
    summon: { type: 'summon', wind: 1.1 } }, { enrage: 0.35, minions: ['runner', 'runner', 'riot'] });
  // ---- The Undercity
  SL('metro1', 'Sucks you in, then burrows and erupts under you', ['suck', 'burrow'], {
    suck: { type: 'pull', r: 220, t: 1.0, spd: 120, rr: 50, f: 0.8, wind: 1.1, text: 'SUCTION!', tc: '#d87a8a' },
    burrow: { type: 'burrow', wind: 0.5, r: 70, f: 0.4, text: 'BURROW!', tc: '#d87a8a' } });
  SL('metro2', 'Snuffs your light, sends homing echoes and wails', ['blackout', 'echoes', 'wail'], {
    blackout: { type: 'blackout', t: 5, wind: 1.0, text: 'LIGHTS OUT!', tc: '#8a9aff' },
    echoes: { type: 'fan', n: 3, spread: 0.6, spd: 72, r: 6, f: 0.5, st: 'echo', home: 1.8, life: 5, wind: 0.9, text: 'ECHOES!', tc: '#8a9aff' },
    wail: { type: 'slam', r: 180, slow: 2, f: 0.33, wind: 1.3, col: '#aab0ff' } });
  SL('metro3', 'Sends a tidal wave that shoves you and erupts geysers', ['tide', 'geysers'], {
    tide: { type: 'tide', spd: 125, len: 120, f: 0.5, wind: 1.0, text: 'TIDAL WAVE!', tc: '#5ab8f0' },
    geysers: { type: 'spots', pat: 'player', n: 6, rad: 90, rr: 18, f: 0.6, knock: 120, st: 'geyser', wind: 1.0, step: 0.12, text: 'GEYSERS!', tc: '#5ab8f0' } });
  SL('metro4', 'Invisible until hit. Screeches, lunges and calls the dark', ['screech', 'lunge', 'summon'], {
    screech: { type: 'slam', r: 190, f: 0.33, wind: 1.0, col: '#b090ff', text: 'SCREECH!', tc: '#b090ff' },
    lunge: { type: 'charge', wind: 0.9, text: 'LUNGE!' },
    summon: { type: 'summon', wind: 1.1 } }, { enrage: 0.35, minions: ['runner', 'crawler', 'leaper'] });

  // ---------------------------------------------------------------- hazards (ground effects, projectiles, mines...)
  // shape: burst (hits once when the warning ends), pool (hurts over time), proj (flies), mine, band (tidal wave), closing (arena ring), cone.
  const STY = {
    root: { shape: 'burst', col: '#6a4a22', col2: '#3e7a2a', draw: 'spike' },
    ice: { shape: 'burst', col: '#bfe8ff', col2: '#5ab8f0', draw: 'spike' },
    pillar: { shape: 'burst', col: '#ff7a18', col2: '#ffd060', draw: 'flame' },
    meteor: { shape: 'burst', col: '#ff5a10', col2: '#ffc040', draw: 'crater', boom: 1 },
    satchel: { shape: 'burst', col: '#ffb020', col2: '#fff0a0', draw: 'crater', boom: 1 },
    dive: { shape: 'burst', col: '#18181c', col2: '#e8c040', draw: 'dive' },
    geyser: { shape: 'burst', col: '#5ab8f0', col2: '#e8fbff', draw: 'geyser' },
    puddle: { shape: 'pool', col: '#6ab02c', col2: '#cfff60', draw: 'pool' },
    gas: { shape: 'pool', col: '#b8c82c', col2: '#f0ff80', draw: 'pool' },
    honey: { shape: 'pool', col: '#e0a418', col2: '#ffe27a', draw: 'pool' },
    cold: { shape: 'pool', col: '#a8d8f0', col2: '#ffffff', draw: 'pool' },
    bramble: { shape: 'pool', col: '#3e5a22', col2: '#8a6a3a', draw: 'brambles' },
    fire: { shape: 'pool', col: '#ff7a18', col2: '#ffd060', draw: 'flame' },
    thorn: { shape: 'proj', col: '#8a6a3a', col2: '#c8e060', draw: 'orb' },
    bee: { shape: 'proj', col: '#f2c230', col2: '#2a1c0a', draw: 'orb' },
    scalpel: { shape: 'proj', col: '#e0e6ea', col2: '#9aa0a8', draw: 'orb' },
    acid: { shape: 'proj', col: '#7ac82e', col2: '#d8ff50', draw: 'orb' },
    fireball: { shape: 'proj', col: '#ff7a18', col2: '#ffe080', draw: 'orb' },
    bale: { shape: 'proj', col: '#d8b040', col2: '#8a6a20', draw: 'bale' },
    crowshot: { shape: 'proj', col: '#2a2a32', col2: '#e8c040', draw: 'orb' },
    shard: { shape: 'proj', col: '#7ae0ff', col2: '#ffffff', draw: 'orb' },
    echo: { shape: 'proj', col: '#6a78ff', col2: '#dfe4ff', draw: 'orb' },
    mine: { shape: 'mine', col: '#3a3a30', col2: '#ff2a2a', draw: 'mine' },
    tide: { shape: 'band', col: '#3a8ac0', col2: '#e8fbff', draw: 'band' },
    wall: { shape: 'closing', col: '#7ac8f0', col2: '#e8fbff', draw: 'closing' },
    cone: { shape: 'cone', col: '#e8c040', col2: '#fff0a0', draw: 'cone' },
  };
  const CAP = 70;

  function addHz(g, o) {
    if (!g.hz) g.hz = [];
    if (g.hz.length >= CAP) return null;
    const s = STY[o.st];
    const h = Object.assign({ x: 0, y: 0, r: 14, w: 0, dmg: 0, tick: 0, tickEvery: 0.5, slow: 0, root: 0, knock: 0, t: 0.45, vx: 0, vy: 0, ang: 0, hit: {}, on: false, life: 0, seed: Math.random() * 100, shape: s.shape }, o);
    h.w0 = Math.max(0.01, h.w || 0.01); h.t0 = Math.max(0.01, h.t); h.tk = 0;
    g.hz.push(h);
    return h;
  }
  MB.addHz = addHz;

  function eachPlayer(g, fn) { for (let i = 0; i < g.players.length; i++) { const q = g.players[i]; if (!q.dead) fn(q, i); } }
  function hitPlayers(g, x, y, r, dmg, o) {
    o = o || {};
    eachPlayer(g, (q) => {
      const d = Math.hypot(q.x - x, q.y - y);
      if (d > r + q.radius || q.invuln > 0) return;
      if (dmg > 0) q.hurt(dmg, g, x, y);
      if (o.slow) q.slowT = Math.max(q.slowT, o.slow);
      if (o.root) q.rootT = Math.max(q.rootT || 0, o.root);
      if (o.knock) { q.kx += ((q.x - x) / (d || 1)) * o.knock; q.ky += ((q.y - y) / (d || 1)) * o.knock; }
    });
  }
  const free = (x, y, r) => x > 12 && y > 12 && x < ZS.World.w - 12 && y < ZS.World.h - 12 && ZS.World.isFree(x, y, r || 6);
  function nearFree(x, y, r) { for (let k = 0; k < 8; k++) { const px = x + (k ? U.rand(-14, 14) * k * 0.4 : 0), py = y + (k ? U.rand(-14, 14) * k * 0.4 : 0); if (free(px, py, r)) return [px, py]; } return null; }

  function activate(g, h) {
    h.on = true;
    const s = STY[h.st], fx = g.fx;
    if (h.shape === 'cone') {
      eachPlayer(g, (q) => {
        const d = Math.hypot(q.x - h.x, q.y - h.y); if (d > h.r + q.radius) return;
        let da = Math.atan2(q.y - h.y, q.x - h.x) - h.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) <= h.half && q.invuln <= 0) { q.hurt(h.dmg, g, h.x, h.y); q.kx += Math.cos(h.ang) * 120; q.ky += Math.sin(h.ang) * 120; }
      });
      fx.dust(h.x + Math.cos(h.ang) * h.r * 0.6, h.y + Math.sin(h.ang) * h.r * 0.6, 10); ZS.Audio.play('slam'); g.addShake(4);
    } else if (h.shape === 'burst') {
      if (h.dmg) hitPlayers(g, h.x, h.y, h.r, h.dmg, { slow: h.slow, knock: h.knock });
      if (s.boom) { fx.explosion(h.x, h.y, h.r * 0.9); ZS.Audio.play('explosion'); g.addShake(4); }
      else if (s.draw === 'flame') fx.burst(h.x, h.y, 6, '#ff9a2a');
      else if (s.draw === 'geyser') fx.burst(h.x, h.y, 8, '#bfe8ff');
      else if (s.draw === 'spike') fx.dust(h.x, h.y, 5);
      else if (s.draw === 'dive') fx.burst(h.x, h.y, 5, '#18181c');
    } else if (h.shape === 'pool') {
      if (h.dmg) hitPlayers(g, h.x, h.y, h.r, h.dmg, { slow: h.slow });
      if (h.draw === 'gas' || h.st === 'gas') fx.burst(h.x, h.y, 8, '#d8e040');
    }
  }

  function endProj(g, h) {
    if (h.onEnd) {
      const o = h.onEnd, s = STY[o.st];
      addHz(g, { st: o.st, x: h.x, y: h.y, r: o.rr, w: 0.01, dmg: o.bf ? o.bf * h.base : 0, tick: o.f ? Math.round(o.f * h.base) : 0, slow: o.slow || 0, t: o.persist || 0.45 });
      if (s.shape === 'pool' && o.st === 'fire') g.fx.burst(h.x, h.y, 6, '#ff9a2a');
    } else if (h.st === 'fireball') g.fx.burst(h.x, h.y, 6, '#ff9a2a');
    h.dead = true;
  }

  MB.update = function (g, dt) {
    // light and grain effects fade back by themselves
    if (g.darkT > 0) { g.darkT -= dt; g.darkMul = Math.max(0.3, g.darkMul - dt * 2); } else if (g.darkMul < 1) g.darkMul = Math.min(1, g.darkMul + dt * 0.7);
    if (g.grainT > 0) g.grainT -= dt;
    const hz = g.hz; if (!hz || !hz.length) return;
    for (let i = hz.length - 1; i >= 0; i--) {
      const h = hz[i];
      if (h.w > 0) {
        h.w -= dt;
        if (h.shape === 'cone' || h.shape === 'closing' || h.shape === 'band' || h.shape === 'proj') { /* keeps its warning until it starts */ }
        if (h.w <= 0) { if (h.shape === 'closing') { h.on = true; } else activate(g, h); }
        if (h.shape === 'mine' && h.w <= 0) h.on = true;
        continue;
      }
      h.t -= dt; h.life += dt;
      const players = g.players;
      if (h.shape === 'proj') {
        if (h.home) { let best = null, bd = 1e9; eachPlayer(g, (q) => { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < bd) { bd = d; best = q; } }); if (best) { let da = Math.atan2(best.y - h.y, best.x - h.x) - h.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); h.ang += Math.max(-h.home * dt, Math.min(h.home * dt, da)); const sp = Math.hypot(h.vx, h.vy); h.vx = Math.cos(h.ang) * sp; h.vy = Math.sin(h.ang) * sp; } }
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (Math.random() < dt * 20) g.fx.add({ x: h.x, y: h.y, vx: 0, vy: 0, life: 0.3, max: 0.3, color: STY[h.st].col, size: 1.5, drag: 1 });
        let end = h.t <= 0 || ZS.World.blocked(h.x, h.y);
        if (h.stay) end = h.t <= 0 || (h.st === 'bale' && ZS.World.blocked(h.x, h.y));
        for (let k = 0; k < players.length; k++) {
          const q = players[k];
          if (q.dead || Math.hypot(q.x - h.x, q.y - h.y) > h.r + q.radius) continue;
          if (h.stay) {
            h.tk = h.tk || {};
            if (h.once ? h.hit[k] : (h.tk[k] || 0) > g.stats.time) continue;
            h.hit[k] = 1; h.tk[k] = g.stats.time + (h.tick || 0.6);
            if (q.invuln <= 0) { q.hurt(h.dmg, g, h.x - h.vx * 0.1, h.y - h.vy * 0.1); if (h.knock) { const a = Math.atan2(h.vy, h.vx); q.kx += Math.cos(a) * h.knock; q.ky += Math.sin(a) * h.knock; } if (h.slow) q.slowT = Math.max(q.slowT, h.slow); }
          } else if (q.invuln <= 0) { q.hurt(h.dmg, g, h.x - h.vx * 0.1, h.y - h.vy * 0.1); if (h.slow) q.slowT = Math.max(q.slowT, h.slow); end = true; break; }
        }
        if (end) { endProj(g, h); }
      } else if (h.shape === 'pool') {
        if (h.grow) h.r = Math.min(h.r0 * 1.6, h.r + dt * 3);
        h.tk -= dt;
        if (h.tick && h.tk <= 0) { h.tk = h.tickEvery; hitPlayers(g, h.x, h.y, h.r, h.tick, { slow: h.slow }); }
        else if (h.slow) hitPlayers(g, h.x, h.y, h.r, 0, { slow: 0.4 });
        if (h.st === 'fire' && Math.random() < dt * 8) g.fx.add({ x: h.x + U.rand(-h.r, h.r) * 0.7, y: h.y + U.rand(-h.r, h.r) * 0.7, vx: 0, vy: -20, life: 0.4, max: 0.4, color: '#ffb040', size: 1.5, drag: 1 });
      } else if (h.shape === 'mine') {
        let boom = false;
        eachPlayer(g, (q) => { if (Math.hypot(q.x - h.x, q.y - h.y) < h.r + q.radius - 2) boom = true; });
        if (boom) { fxBoom(g, h); h.dead = true; }
      } else if (h.shape === 'band') {
        h.x += h.vx * dt; h.y += h.vy * dt;
        const ux = h.vx / (Math.hypot(h.vx, h.vy) || 1), uy = h.vy / (Math.hypot(h.vx, h.vy) || 1);
        eachPlayer(g, (q, k) => {
          const rx = q.x - h.x, ry = q.y - h.y, along = rx * ux + ry * uy, perp = Math.abs(-rx * uy + ry * ux);
          if (Math.abs(along) < h.r && perp < h.len) {
            q.x += ux * 105 * dt; q.y += uy * 105 * dt; ZS.World.collide(q);
            if (!h.hit[k] && q.invuln <= 0) { h.hit[k] = 1; q.hurt(h.dmg, g, h.x, h.y); q.slowT = Math.max(q.slowT, 1.2); }
          }
        });
        if (Math.random() < dt * 30) g.fx.add({ x: h.x + (-uy) * U.rand(-h.len, h.len), y: h.y + ux * U.rand(-h.len, h.len), vx: 0, vy: -10, life: 0.4, max: 0.4, color: '#e8fbff', size: 1.5, drag: 1 });
        if (ZS.World.blocked(h.x, h.y) && h.life > 1.5) h.t = 0;
      } else if (h.shape === 'closing') {
        const k = Math.min(1, h.life / (h.t0 * 0.7)); h.r = h.r0 + (h.r1 - h.r0) * k;
        h.tk -= dt;
        if (h.tk <= 0) { h.tk = 0.5; eachPlayer(g, (q) => { if (Math.hypot(q.x - h.x, q.y - h.y) > h.r && q.invuln <= 0) { q.hurt(h.tick, g, h.x, h.y); q.slowT = Math.max(q.slowT, 0.6); } }); }
      }
      if (h.t <= 0 || h.dead) hz.splice(i, 1);
    }
  };

  function fxBoom(g, h) {
    g.fx.explosion(h.x, h.y, h.br || 34); ZS.Audio.play('explosion'); g.addShake(5);
    hitPlayers(g, h.x, h.y, h.br || 34, h.dmg, { knock: 90 });
  }

  // ---------------------------------------------------------------- powers
  const rnd = (a) => U.rand(a[0], a[1]);
  const dmgOf = (z, f) => Math.max(8, Math.round(z.dmg * f));
  function spotPositions(z, p, M) {
    const out = [], n = M.n || 1;
    if (M.pat === 'line') { const a = Math.atan2(p.y - z.y, p.x - z.x); for (let i = 1; i <= n; i++) out.push([z.x + Math.cos(a) * (z.radius + i * M.rr * 1.9), z.y + Math.sin(a) * (z.radius + i * M.rr * 1.9), (i - 1) * (M.step || 0)]); }
    else if (M.pat === 'player') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = i === 0 ? 0 : U.rand(14, M.rad); out.push([p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, i * (M.step || 0)]); } }
    else if (M.pat === 'self') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = U.rand(34, M.rad); out.push([z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, i * (M.step || 0)]); } }
    else if (M.pat === 'selfring') { const a0 = Math.random() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283; out.push([z.x + Math.cos(a) * M.rad, z.y + Math.sin(a) * M.rad, 0]); } }
    else if (M.pat === 'rings') { (M.rads).forEach((rad, ri) => { const a0 = Math.random() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283; out.push([p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, ri * (M.ringStep || 0.3)]); } }); }
    return out;
  }

  const TYPES = {
    slam: {
      wind: 1.4,
      start(z, g, p, c, M) { g.fx.tele(z.x, z.y, M.r, c.wind, M.col || '#ff2a2a'); g.fx.text(z.x, z.y - 24, 'TAKE COVER!', '#ff5a3a'); },
      fire(z, g, p, c, M) { g.addShock(z.x, z.y, M.r, 175, M.f || 0.33, M.slow || 0, M.col || '#ffe0a0'); },
      act(z, g, p, c, M) {
        if ((M.rings || 1) > 1 && !c.second && c.t >= 0.85) { c.second = 1; g.fx.tele(z.x, z.y, M.r, 0.01, M.col || '#ff2a2a'); g.addShock(z.x, z.y, M.r, 175, M.f || 0.33, 0, M.col || '#ffe0a0'); }
        return c.t >= ((M.rings || 1) > 1 ? 1.7 : 0.9);
      },
    },
    spots: {
      wind: 1.0,
      start(z, g, p, c, M) {
        const pts = spotPositions(z, p, M), s = STY[M.st]; c.dur = 0.9;
        pts.forEach(([x, y, dl]) => {
          if (!free(x, y, 3) && M.pat !== 'self' && M.pat !== 'selfring') { /* markers may sit on obstacles; the hit still lands */ }
          const dmg = dmgOf(z, M.f || 0.8);
          const o = { st: M.st, x, y, r: M.rr, w: c.wind + dl, slow: M.slow || 0, knock: M.knock || 0, base: z.dmg };
          if (s.shape === 'burst') { o.dmg = dmg; o.t = 0.5; }
          else if (s.shape === 'pool') { o.dmg = M.bf ? dmgOf(z, M.bf) : 0; o.tick = M.tick ? dmgOf(z, M.f) : 0; o.tickEvery = M.tick || 0.5; o.t = M.persist || 5; o.grow = M.grow ? 1 : 0; o.r0 = M.rr; }
          else if (s.shape === 'mine') { o.dmg = dmg; o.t = M.persist || 25; o.br = M.br || 34; }
          addHz(g, o); c.dur = Math.max(c.dur, c.wind + dl + 0.7);
        });
        if (M.bf && s.shape === 'burst') { /* single big blast (satchel) is a burst */ }
        g.fx.text(z.x, z.y - 24, M.text || '', M.tc || '#ff5a3a');
      },
      act(z, g, p, c, M) { return c.t >= (c.dur - c.wind); },
    },
    fan: {
      wind: 0.9,
      start(z, g, p, c, M) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); if (M.cone) c.tele = g.fx.teleCone(z.x, z.y, c.ang, M.cone, M.spread / 2 + 0.06, c.wind); else g.fx.teleLine(z.x, z.y, c.ang, 190, c.wind); },
      aim(z, g, p, c, M) { if (M.cone) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); if (c.tele) { c.tele.angle = c.ang; c.tele.x = z.x; c.tele.y = z.y; } } z.angle = c.ang; },
      fire(z, g, p, c, M) {
        const base = Math.atan2(p.y - z.y, p.x - z.x);
        for (let i = 0; i < M.n; i++) {
          const a = base + (M.n > 1 ? (i / (M.n - 1) - 0.5) * M.spread : 0);
          const h = addHz(g, { st: M.st, x: z.x + Math.cos(a) * (z.radius + 4), y: z.y + Math.sin(a) * (z.radius + 4), r: M.r, w: 0, dmg: dmgOf(z, M.f), vx: Math.cos(a) * M.spd, vy: Math.sin(a) * M.spd, ang: a, t: M.life || 2, home: M.home || 0, stay: M.stay || 0, once: M.once || 0, tick: M.tick || 0, knock: M.knock || 0, slow: M.slow || 0, onEnd: M.onEnd || null, base: z.dmg });
          if (h) h.w0 = 0.01;
        }
        ZS.Audio.play('spit');
      },
      act(z, g, p, c) { return c.t >= 0.5; },
    },
    charge: {
      wind: 1.1,
      start(z, g, p, c, M) { c.rep = 0; c.ang = Math.atan2(p.y - z.y, p.x - z.x); },
      aim(z, g, p, c, M) {
        if (c.t < c.wind - 0.45) c.ang = Math.atan2(p.y - z.y, p.x - z.x);
        if (!c.lined && c.t >= c.wind - 0.45) { c.lined = true; g.fx.teleLine(z.x, z.y, c.ang, 250, 0.45); }
        z.angle = c.ang;
      },
      fire(z, g, p, c) { c.ex = z.x; c.ey = z.y; c.dist = 0; ZS.Audio.play('bossRoar'); },
      act(z, g, p, c, M, dt) {
        const sp = M.spd || 290;
        if (c.t > 0.02) { const moved = Math.hypot(z.x - c.ex, z.y - c.ey); if (moved < sp * (c.lastDt || 0.016) * 0.45 && c.t > 0.08) { z.stunT = 2.2; g.fx.text(z.x, z.y - 22, 'CRASHED!', '#ffe14d'); g.fx.dust(z.x, z.y, 18); g.addShake(5); ZS.Audio.play('slam'); return true; } }
        c.ex = z.x; c.ey = z.y; c.lastDt = dt; z.angle = c.ang;
        z.x += Math.cos(c.ang) * sp * dt; z.y += Math.sin(c.ang) * sp * dt; c.dist += sp * dt;
        g.fx.dust(z.x, z.y, 1);
        if (M.trail && c.dist >= (c.nextT || 0)) { c.nextT = c.dist + 26; addHz(g, M.trail === 'fire' ? { st: 'fire', x: z.x, y: z.y, r: 14, w: 0.01, tick: dmgOf(z, 0.2), t: 3.5, base: z.dmg } : { st: 'bramble', x: z.x, y: z.y, r: 13, w: 0.01, tick: dmgOf(z, 0.16), slow: 1, t: 6, base: z.dmg }); }
        let hit = false;
        eachPlayer(g, (q) => { if (Math.hypot(q.x - z.x, q.y - z.y) < z.radius + q.radius + 2 + (M.wide || 0)) { q.hurt(z.dmg * 1.3, g, z.x, z.y); q.kx += Math.cos(c.ang) * 160; q.ky += Math.sin(c.ang) * 160; hit = true; } });
        if (hit || c.t >= 0.75) {
          if (c.rep + 1 < (M.n || 1)) { c.rep++; c.phase = 'wind'; c.wind = 0.6; c.t = 0; c.lined = false; z.wind = 0.6; c.ex = undefined; return false; }
          return true;
        }
        return false;
      },
    },
    pull: {
      wind: 1.1,
      start(z, g, p, c, M) {
        c.tgt = null;
        if (M.single) { let bd = 1e9; eachPlayer(g, (q) => { const d = Math.hypot(q.x - z.x, q.y - z.y); if (d < bd) { bd = d; c.tgt = q; } }); c.ang = Math.atan2(p.y - z.y, p.x - z.x); g.fx.teleLine(z.x, z.y, c.ang, M.r, c.wind); }
        else g.fx.tele(z.x, z.y, M.r, c.wind, '#b070ff');
      },
      aim(z, g, p, c, M) { if (M.single) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); z.angle = c.ang; } },
      fire(z, g, p, c, M) { c.pt = 0; ZS.Audio.play('bossRoar'); },
      act(z, g, p, c, M, dt) {
        if (c.t < M.t) {
          eachPlayer(g, (q) => {
            const d = Math.hypot(q.x - z.x, q.y - z.y);
            if (M.single ? (q !== c.tgt || d > M.r) : d > M.r) return;
            if (d < z.radius + q.radius + 4) return;
            q.x += ((z.x - q.x) / d) * M.spd * dt; q.y += ((z.y - q.y) / d) * M.spd * dt; ZS.World.collide(q);
          });
          if (Math.random() < 0.6) { const a = Math.random() * 6.283; g.fx.add({ x: z.x + Math.cos(a) * M.r * 0.8, y: z.y + Math.sin(a) * M.r * 0.8, vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 90, life: 0.5, max: 0.5, color: '#b070ff', size: 1.5, drag: 1 }); }
          return false;
        }
        if (!c.boom) { c.boom = 1; g.fx.ring(z.x, z.y, M.rr, '#ff7a18'); g.fx.explosion(z.x, z.y, M.rr * 0.4); ZS.Audio.play('slam'); g.addShake(7); hitPlayers(g, z.x, z.y, M.rr, dmgOf(z, M.f), { knock: 140 }); }
        return c.t >= M.t + 0.5;
      },
    },
    summon: { wind: 1.1, start(z, g) { g.fx.tele(z.x, z.y, 44, 1.1, '#a040ff'); }, fire(z, g) { z.summon(g, C.BOSSES[z.type]); }, act(z, g, p, c) { return c.t >= 0.8; } },
    pods: {
      wind: 1.2,
      start(z, g) { g.fx.tele(z.x, z.y, 50, 1.2, '#5ab04a'); },
      fire(z, g, p, c, M) {
        const have = g.zombies.filter((o) => o.type === 'pod' && !o.dead).length;
        for (let k = 0, made = 0; k < 40 && made < M.n && have + made < 5; k++) {
          const a = Math.random() * 6.283, d = U.rand(34, 70), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d;
          if (!free(x, y, 7)) continue;
          const o = new ZS.Zombie('pod', x, y, Math.max(1, z.wave - 4), g.mods); o.minion = true; o.owner = z.id; g.zombies.push(o); made++; g.fx.burst(x, y, 6, '#5ab04a');
        }
        g.fx.text(z.x, z.y - 24, 'DESTROY THE PODS!', '#8acf5a');
      },
      act(z, g, p, c) { return c.t >= 0.8; },
    },
    swap: {
      wind: 1.0,
      start(z, g) { g.fx.tele(z.x, z.y, 40, 1.0, '#e8c860'); },
      fire(z, g, p, c, M) {
        const hp = Math.round(120 + z.wave * 6), have = g.zombies.filter((o) => o.type === 'decoy' && !o.dead).length;
        for (let k = 0, made = 0; k < 40 && made < M.n && have + made < 6; k++) {
          const a = Math.random() * 6.283, d = U.rand(34, 80), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d;
          if (!free(x, y, 8)) continue;
          const o = new ZS.Zombie('decoy', x, y, Math.max(1, z.wave - 6), g.mods); o.maxHp = o.hp = hp; o.minion = true; o.owner = z.id; o.angle = z.angle; g.zombies.push(o); made++; g.fx.burst(x, y, 6, '#e8c860');
        }
        for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, d = U.rand(70, 160), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d; if (free(x, y, 10)) { g.fx.burst(z.x, z.y, 10, '#e8c860'); z.x = x; z.y = y; g.fx.burst(x, y, 10, '#e8c860'); break; } }
        ZS.Audio.play('bossRoar');
      },
      act(z, g, p, c) { return c.t >= 0.6; },
    },
    sweep: {
      wind: 1.0,
      start(z, g, p, c, M) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); c.h = addHz(g, { st: 'cone', x: z.x, y: z.y, r: M.r, half: M.half, ang: c.ang, w: c.wind, dmg: dmgOf(z, M.f), t: 0.4, base: z.dmg }); },
      aim(z, g, p, c) { z.angle = c.ang; if (c.h && c.t < c.wind - 0.4) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); c.h.ang = c.ang; c.h.x = z.x; c.h.y = z.y; } },
      act(z, g, p, c) { return c.t >= 0.7; },
    },
    freeze: {
      wind: 1.3,
      start(z, g, p, c, M) { g.fx.tele(z.x, z.y, M.r, c.wind, '#7ae0ff'); },
      fire(z, g, p, c, M) { g.fx.ring(z.x, z.y, M.r, '#bfe8ff'); g.addShake(4); ZS.Audio.play('shockwave'); hitPlayers(g, z.x, z.y, M.r, 0, { root: M.t, slow: M.t + 1.2 }); eachPlayer(g, (q) => { if (Math.hypot(q.x - z.x, q.y - z.y) < M.r + q.radius) g.fx.text(q.x, q.y - 14, 'FROZEN!', '#7ae0ff'); }); },
      act(z, g, p, c, M) { return c.t >= 0.9; },
    },
    blackout: {
      wind: 1.0,
      start(z, g) { g.fx.tele(z.x, z.y, 60, 1.0, '#5a68ff'); },
      fire(z, g, p, c, M) { g.darkT = M.t; g.fx.ring(z.x, z.y, 120, '#5a68ff'); g.addShake(2); },
      act(z, g, p, c) { return c.t >= 0.6; },
    },
    grain: {
      wind: 1.1,
      start(z, g, p, c, M) { g.fx.tele(z.x, z.y, M.r, c.wind, '#e8b030'); },
      fire(z, g, p, c, M) { g.addShock(z.x, z.y, M.r, 175, M.f, 0, '#e8b030'); g.grainT = M.t; },
      act(z, g, p, c) { return c.t >= 0.9; },
    },
    burrow: {
      wind: 0.5,
      start(z, g) { g.fx.dust(z.x, z.y, 14); },
      fire(z, g, p, c, M) {
        c.dst = null;
        for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, d = U.rand(36, 80), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (free(x, y, 12)) { c.dst = [x, y]; break; } }
        if (!c.dst) c.dst = [z.x, z.y];
        z.hidden = true; g.fx.tele(c.dst[0], c.dst[1], M.r, 1.1, '#d87a8a');
      },
      act(z, g, p, c, M, dt) {
        if (Math.random() < 0.7) g.fx.dust(z.x, z.y, 1);
        const k = Math.min(1, c.t / 1.1); z.x += (c.dst[0] - z.x) * Math.min(1, dt * 5); z.y += (c.dst[1] - z.y) * Math.min(1, dt * 5);
        if (c.t >= 1.1) { z.hidden = false; z.x = c.dst[0]; z.y = c.dst[1]; g.addShock(z.x, z.y, M.r, 200, M.f, 0, '#d87a8a'); g.fx.dust(z.x, z.y, 16); ZS.Audio.play('slam'); return true; }
        return false;
      },
    },
    tide: {
      wind: 1.0,
      start(z, g, p, c, M) { c.ang = Math.atan2(p.y - z.y, p.x - z.x); g.fx.teleLine(z.x, z.y, c.ang, 320, c.wind); },
      aim(z, g, p, c) { z.angle = c.ang; },
      fire(z, g, p, c, M) {
        const a = c.ang, o = addHz(g, { st: 'tide', x: z.x + Math.cos(a) * 14, y: z.y + Math.sin(a) * 14, r: 10, len: M.len, ang: a, vx: Math.cos(a) * M.spd, vy: Math.sin(a) * M.spd, w: 0, dmg: dmgOf(z, M.f), t: 3.2 });
        if (o) o.w0 = 0.01; ZS.Audio.play('shockwave'); g.addShake(3);
      },
      act(z, g, p, c) { return c.t >= 0.8; },
    },
    closing: {
      wind: 1.2,
      start(z, g, p, c, M) { g.fx.tele(z.x, z.y, M.r0, c.wind, '#7ac8f0'); },
      fire(z, g, p, c, M) { addHz(g, { st: 'wall', x: z.x, y: z.y, r: M.r0, r0: M.r0, r1: M.r1, w: 0, t: M.t + 2, tick: dmgOf(z, M.f), ang: 0 }); g.addShake(4); ZS.Audio.play('shockwave'); },
      act(z, g, p, c) { return c.t >= 1.0; },
    },
  };

  // Always-on behaviours.
  const PASS = {
    pine4(z, dt, g) { // sap pods heal it
      const n = g.zombies.reduce((a, o) => a + (o.type === 'pod' && !o.dead ? 1 : 0), 0);
      if (n && z.hp < z.maxHp) { z.hp = Math.min(z.maxHp, z.hp + z.maxHp * 0.012 * n * dt); if (Math.random() < dt * 5) g.fx.add({ x: z.x + U.rand(-8, 8), y: z.y + U.rand(-8, 8), vx: 0, vy: -16, life: 0.6, max: 0.6, color: '#7ae04a', size: 2, drag: 1 }); }
    },
    town4(z, dt, g) { // splits when hurt
      [[0.66, 'sp1'], [0.33, 'sp2']].forEach(([f, k]) => {
        if (z[k] || z.hp > z.maxHp * f) return;
        z[k] = 1; g.fx.ring(z.x, z.y, 50, '#a0ff30'); g.fx.text(z.x, z.y - 24, 'IT SPLITS!', '#a0ff30'); ZS.Audio.play('bossRoar'); g.addShake(4);
        for (let s = -1; s <= 1; s += 2) {
          const a = z.angle + (s * Math.PI) / 2, x = z.x + Math.cos(a) * 20, y = z.y + Math.sin(a) * 20;
          const o = new ZS.Zombie('nullling', free(x, y, 7) ? x : z.x, free(x, y, 7) ? y : z.y, Math.max(1, z.wave - 4), g.mods);
          o.minion = true; o.maxHp = o.hp = Math.round(z.maxHp * 0.07); o.owner = z.id; g.zombies.push(o); g.fx.burst(o.x, o.y, 8, '#a0ff30');
        }
      });
    },
  };

  MB.ai = function (z, dt, g, p, d, B) {
    const fx = g.fx, A = ZS.Audio;
    if (PASS[z.type]) PASS[z.type](z, dt, g);
    if (B.enrage && !z.enraged && z.hp < z.maxHp * B.enrage) { z.enraged = true; z.speed *= 1.15; A.play('bossRoar'); g.addShake(6); fx.text(z.x, z.y - 24, 'ENRAGED!', '#ff4a2a'); fx.ring(z.x, z.y, 60, '#ff4a2a'); }
    const cdMul = z.enraged ? 0.7 : 1;
    let c = z.cast;
    if (!c) {
      z.wind = 0; z.hidden = false;
      z.bcd -= dt;
      if (z.bcd > 0 || d > 380) return B.kite && d < B.kite ? -0.8 : 1;
      const opts = B.abil.filter((a) => a !== z.lastAbil && !(B.moves[a].type === 'charge' && d < 50) && !(B.moves[a].maxd && d > B.moves[a].maxd));
      const kind = U.pick(opts.length ? opts : B.abil); z.lastAbil = kind;
      const M = B.moves[kind], T = TYPES[M.type];
      c = z.cast = { kind, M, T, t: 0, phase: 'wind', wind: (M.wind || T.wind || 1) * (z.enraged ? 0.85 : 1), ang: Math.atan2(p.y - z.y, p.x - z.x) };
      z.wind = c.wind; A.play('tele');
      if (M.text && M.type !== 'spots') fx.text(z.x, z.y - 26, M.text, M.tc || '#ff5a3a');
      if (T.start) T.start(z, g, p, c, M);
      return 0;
    }
    const M = c.M, T = c.T;
    c.t += dt;
    if (c.phase === 'wind') {
      z.wind = Math.max(0.01, c.wind - c.t);
      if (T.aim) T.aim(z, g, p, c, M);
      if (c.t < c.wind) return 0;
      c.phase = 'act'; c.t = 0; z.wind = 0;
      if (T.fire) T.fire(z, g, p, c, M);
      return 0;
    }
    const done = T.act ? T.act(z, g, p, c, M, dt) : c.t >= 0.8;
    if (done) { z.cast = null; z.hidden = false; z.bcd = (M.cd ? rnd(M.cd) : U.rand(4.5, 6.5)) * cdMul; }
    return 0;
  };

  // Visibility: the Blind King is nearly invisible until hit, the burrowed leech fades.
  // A short squirt of flame from a burn trooper.
  MB.burnerFire = function (z, g, p) { TYPES.fan.fire(z, g, p, {}, { n: 4, spread: 0.5, spd: 215, r: 4, f: 0.7, st: 'fireball', life: 0.6 }); };
  MB.alpha = function (z) {
    if (z.type === 'metro4') { const left = ((z.revUntil || 0) - performance.now()) / 1000; return left > 0 ? Math.min(1, 0.4 + left) : 0.1 + 0.04 * Math.sin(performance.now() / 220); }
    if (z.hidden) return 0.22;
    return 1;
  };
  MB.reveal = function (z) { if (z.type === 'metro4') z.revUntil = performance.now() + 1500; };
  // When a boss dies its helpers die with it.
  MB.onBossDeath = function (g, z) { g.zombies.forEach((o) => { if (o.owner === z.id && !o.dead) { o.dead = true; g.fx.burst(o.x, o.y, 6, '#c8c8c8'); } }); };
  MB.reset = function (g) { g.hz = []; g.darkMul = 1; g.darkT = 0; g.grainT = 0; };

  // ---------------------------------------------------------------- drawing
  const R = Math.round;
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); }
  function seeded(seed, i) { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }

  function drawOne(ctx, h, x, y, tm) {
    const s = STY[h.st]; if (!s) return;
    if (h.w > 0 && h.shape !== 'proj') {
      const k = 1 - h.w / h.w0, pulse = 0.5 + 0.5 * Math.sin(tm * 16);
      if (h.shape === 'cone') {
        ctx.save(); ctx.globalAlpha = 0.18 + 0.12 * pulse; ctx.fillStyle = '#ff3020'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, h.r, h.ang - h.half, h.ang + h.half); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, h.r * k, h.ang - h.half, h.ang + h.half); ctx.closePath(); ctx.fill(); ctx.restore(); return;
      }
      if (h.shape === 'mine') { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffd040'; circle(ctx, x, y, 4); ctx.fill(); ctx.restore(); return; }
      if (h.shape === 'band' || h.shape === 'closing') return;
      ctx.save();
      ctx.globalAlpha = 0.14 + 0.1 * pulse; ctx.fillStyle = h.shape === 'pool' ? s.col : '#ff3020'; circle(ctx, x, y, h.r); ctx.fill();
      ctx.globalAlpha = 0.3; circle(ctx, x, y, h.r * k); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = h.shape === 'pool' ? s.col2 : '#ff5030'; ctx.lineWidth = 1; circle(ctx, x, y, h.r); ctx.stroke();
      ctx.restore(); return;
    }
    const fade = h.t0 ? Math.max(0, Math.min(1, h.t / h.t0)) : 1;
    switch (s.draw) {
      case 'spike': { const k = h.life, n = 7; ctx.save(); ctx.globalAlpha = Math.min(1, fade * 2);
        for (let i = 0; i < n; i++) { const a = seeded(h.seed, i) * 6.283, d = seeded(h.seed, i + 9) * h.r * 0.7, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d, hh = (10 + seeded(h.seed, i + 3) * 8) * Math.min(1, k * 8) * (0.6 + 0.4 * fade);
          for (let j = 0; j < hh; j += 2) { ctx.fillStyle = j > hh * 0.6 ? s.col2 : s.col; const wd = Math.max(1, 4 - (j / hh) * 4); ctx.fillRect(R(bx - wd / 2), R(by - j), R(wd), 2); } }
        ctx.restore(); break; }
      case 'flame': { ctx.save(); const a0 = h.shape === 'pool' ? 0.85 * Math.min(1, fade * 3) : Math.min(1, fade * 2);
        ctx.globalAlpha = a0 * 0.35; ctx.fillStyle = s.col; circle(ctx, x, y, h.r); ctx.fill(); ctx.globalAlpha = a0;
        const n = Math.max(3, Math.round(h.r / 4));
        for (let i = 0; i < n; i++) { const a = seeded(h.seed, i) * 6.283, d = seeded(h.seed, i + 5) * h.r * 0.8, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d, hh = (h.shape === 'pool' ? 6 : 16) + 5 * Math.sin(tm * 14 + i * 2) + (h.shape === 'pool' ? 0 : 6);
          ctx.fillStyle = s.col; ctx.fillRect(R(bx - 2), R(by - hh), 4, R(hh)); ctx.fillStyle = s.col2; ctx.fillRect(R(bx - 1), R(by - hh * 0.6), 2, R(hh * 0.6)); }
        ctx.restore(); break; }
      case 'crater': { const k = Math.min(1, h.life * 4); ctx.save(); ctx.globalAlpha = Math.min(1, fade * 2) * 0.8; ctx.fillStyle = '#1a1612'; circle(ctx, x, y, h.r * 0.9); ctx.fill(); ctx.fillStyle = s.col; circle(ctx, x, y, h.r * 0.6 * (1 - k * 0.3)); ctx.fill(); ctx.fillStyle = s.col2; circle(ctx, x, y, h.r * 0.3 * (1 - k * 0.5)); ctx.fill(); ctx.restore(); break; }
      case 'dive': { const k = Math.min(1, h.life * 5); ctx.save(); ctx.globalAlpha = Math.min(1, fade * 2);
        for (let i = 0; i < 3; i++) { const a = i * 2.1 + h.seed, d = (1 - k) * 22 + 3; ctx.fillStyle = s.col; ctx.fillRect(R(x + Math.cos(a) * d - 3), R(y + Math.sin(a) * d - 2), 6, 4); ctx.fillStyle = s.col2; ctx.fillRect(R(x + Math.cos(a) * d + 3), R(y + Math.sin(a) * d - 1), 2, 2); }
        ctx.restore(); break; }
      case 'geyser': { ctx.save(); ctx.globalAlpha = Math.min(1, fade * 2); for (let i = -2; i <= 2; i++) { const hh = (20 - Math.abs(i) * 4) * Math.min(1, h.life * 6); ctx.fillStyle = s.col; ctx.fillRect(R(x + i * 3 - 1), R(y - hh), 3, R(hh)); ctx.fillStyle = s.col2; ctx.fillRect(R(x + i * 3), R(y - hh), 1, R(hh * 0.8)); } ctx.restore(); break; }
      case 'pool': case 'brambles': { ctx.save(); const a = Math.min(1, fade * 3);
        ctx.globalAlpha = 0.5 * a; ctx.fillStyle = s.col; circle(ctx, x, y, h.r); ctx.fill(); ctx.globalAlpha = 0.85 * a; ctx.strokeStyle = s.col2; ctx.lineWidth = 1; circle(ctx, x, y, h.r); ctx.stroke();
        for (let i = 0; i < 6; i++) { const aa = seeded(h.seed, i) * 6.283, d = seeded(h.seed, i + 4) * h.r * 0.75, ph = (tm * 0.8 + seeded(h.seed, i + 8)) % 1; ctx.fillStyle = s.col2; ctx.globalAlpha = (1 - ph) * a; ctx.fillRect(R(x + Math.cos(aa) * d), R(y + Math.sin(aa) * d - ph * 8), 2, 2); }
        ctx.restore(); break; }
      case 'brambles2': break;
      case 'orb': { ctx.save(); const sp = Math.hypot(h.vx, h.vy) || 1;
        for (let i = 3; i >= 1; i--) { ctx.globalAlpha = 0.18 * (4 - i); ctx.fillStyle = s.col; circle(ctx, x - (h.vx / sp) * i * 3, y - (h.vy / sp) * i * 3, Math.max(1.5, h.r * 0.7)); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.fillStyle = s.col; circle(ctx, x, y, Math.max(2, h.r)); ctx.fill(); ctx.fillStyle = s.col2; circle(ctx, x - 0.5, y - 0.5, Math.max(1, h.r * 0.45)); ctx.fill();
        if (h.st === 'bee') { ctx.fillStyle = '#2a1c0a'; ctx.fillRect(R(x - 1), R(y - h.r), 2, R(h.r * 2)); }
        if (h.st === 'scalpel' || h.st === 'shard' || h.st === 'thorn') { ctx.strokeStyle = s.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - (h.vx / sp) * 6, y - (h.vy / sp) * 6); ctx.lineTo(x + (h.vx / sp) * 5, y + (h.vy / sp) * 5); ctx.stroke(); }
        ctx.restore(); break; }
      case 'bale': { ctx.save(); ctx.translate(x, y); ctx.rotate(h.life * 5); ctx.fillStyle = s.col; ctx.fillRect(-h.r, -h.r, h.r * 2, h.r * 2); ctx.fillStyle = s.col2; ctx.fillRect(-h.r, -2, h.r * 2, 1); ctx.fillRect(-h.r, 3, h.r * 2, 1); ctx.fillRect(-1, -h.r, 1, h.r * 2); ctx.fillStyle = '#f0d070'; ctx.fillRect(-h.r + 2, -h.r + 1, h.r, 2); ctx.restore(); break; }
      case 'mine': { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = s.col; circle(ctx, x, y, 5); ctx.fill(); ctx.fillStyle = Math.sin(tm * 6 + h.seed) > 0.6 ? s.col2 : '#4a1010'; ctx.fillRect(R(x - 1), R(y - 1), 2, 2); ctx.restore(); break; }
      case 'band': { const sp = Math.hypot(h.vx, h.vy) || 1, ux = h.vx / sp, uy = h.vy / sp, nx = -uy, ny = ux; ctx.save();
        for (let i = -h.len; i <= h.len; i += 4) { const wob = Math.sin(tm * 9 + i * 0.3) * 2, px = x + nx * i + ux * wob, py = y + ny * i + uy * wob; ctx.fillStyle = Math.sin(i + tm * 6) > 0.3 ? s.col2 : s.col; ctx.fillRect(R(px - 3), R(py - 3), 6, 6); ctx.fillStyle = s.col; ctx.fillRect(R(px - ux * 7 - 3), R(py - uy * 7 - 3), 6, 6); }
        ctx.restore(); break; }
      case 'closing': { ctx.save(); const a = Math.min(1, fade * 3); ctx.globalAlpha = 0.14 * a; ctx.fillStyle = s.col; ctx.beginPath(); ctx.rect(x - 700, y - 700, 1400, 1400); ctx.arc(x, y, h.r, 0, 6.283, true); ctx.fill('evenodd');
        ctx.globalAlpha = a; ctx.strokeStyle = s.col2; ctx.lineWidth = 3; circle(ctx, x, y, h.r); ctx.stroke(); ctx.strokeStyle = s.col; ctx.lineWidth = 1; circle(ctx, x, y, h.r - 3); ctx.stroke();
        for (let i = 0; i < 28; i++) { const aa = (i / 28) * 6.283; ctx.fillStyle = s.col2; ctx.fillRect(R(x + Math.cos(aa) * h.r - 1), R(y + Math.sin(aa) * h.r - 5 - (i % 3) * 2), 3, 6 + (i % 3) * 2); }
        ctx.restore(); break; }
      case 'cone': { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - h.life * 2.5) * 0.7; ctx.fillStyle = s.col; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, h.r, h.ang - h.half, h.ang + h.half); ctx.closePath(); ctx.fill(); ctx.restore(); break; }
    }
  }

  MB.draw = function (ctx, camX, camY, g) {
    const hz = g.hz; if (!hz || !hz.length) return;
    const tm = performance.now() / 1000;
    for (let i = 0; i < hz.length; i++) {
      const h = hz[i], x = R(h.x - camX), y = R(h.y - camY), rr = (h.shape === 'closing' ? h.r : h.shape === 'band' ? h.len : h.r) + 30;
      if (h.shape !== 'closing' && (x < -rr || y < -rr || x > ctx.canvas.width + rr || y > ctx.canvas.height + rr)) continue;
      drawOne(ctx, h, x, y, tm);
    }
  };
  // Grain storm haze over the screen.
  MB.overlay = function (ctx, vw, vh, g) {
    if (!(g.grainT > 0)) return;
    const a = Math.min(0.6, g.grainT * 0.5), tm = performance.now() / 1000;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#b8902c'; ctx.fillRect(0, 0, vw, vh);
    ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = '#f0d070';
    for (let i = 0; i < 70; i++) { const x = ((i * 97 + tm * 220) % (vw + 40)) - 20, y = ((i * 53 + tm * 60 + Math.sin(i) * 30) % vh); ctx.fillRect(R(x), R(y), 2, 2); }
    ctx.restore();
  };

  // Co-op: what the host sends and what a client rebuilds.
  MB.pack = function (g) { return (g.hz || []).map((h) => [h.st, +h.x.toFixed(1), +h.y.toFixed(1), +h.r.toFixed(1), +Math.max(0, h.w).toFixed(2), +h.w0.toFixed(2), +h.ang.toFixed(2), Math.round(h.vx), Math.round(h.vy), +(h.t0 ? Math.max(0, h.t / h.t0) : 1).toFixed(2), h.half || 0, h.len || 0, +h.life.toFixed(2), h.r0 || 0, h.r1 || 0]); };
  MB.unpack = function (g, list, extra) {
    g.hz = (list || []).map((r) => ({ st: r[0], x: r[1], y: r[2], r: r[3], w: r[4], w0: r[5], ang: r[6], vx: r[7], vy: r[8], t: r[9], t0: 1, half: r[10], len: r[11], life: r[12], r0: r[13], r1: r[14], seed: (r[1] * 7 + r[2] * 13) % 100, shape: STY[r[0]] ? STY[r[0]].shape : 'burst', hit: {} }));
    if (extra) { g.darkMul = extra[0]; g.grainT = extra[1]; }
  };
  MB.tick = function (g, dt) { (g.hz || []).forEach((h) => { if (h.shape === 'proj' || h.shape === 'band') { h.x += h.vx * dt; h.y += h.vy * dt; } if (h.w <= 0) h.life += dt; else h.w -= dt; }); if (g.grainT > 0) g.grainT -= dt; };
})();

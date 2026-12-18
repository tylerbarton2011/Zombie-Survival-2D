/* Game balance and data tables. Tweak numbers here. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  ZS.CFG = {
    MAP_W: 1600,
    MAP_H: 1200,
    VIEW_H: 300, // internal render height in pixels (width follows window aspect)

    PLAYER: { speed: 72, hp: 100, radius: 5 },

    // Number keys 1..7 select weapons in this order.
    WEAPON_ORDER: ['pistol', 'revolver', 'smg', 'shotgun', 'rifle', 'sniper', 'rocket', 'minigun', 'flamethrower'],
    WEAPONS: {
      pistol: {
        name: 'Pistol', dmg: 20, interval: 0.26, mag: 12, reload: 1.0, spread: 0.035,
        pellets: 1, speed: 360, life: 0.9, auto: false, price: 0,
        startReserve: 48, maxReserve: 120, pickup: 12, ammoPrice: 25,
        kick: 6, shake: 0.8, muzzle: 11, color: '#ffe08a',
      },
      revolver: {
        name: 'Revolver', dmg: 55, interval: 0.55, mag: 6, reload: 1.7, spread: 0.02,
        pellets: 1, speed: 400, life: 0.9, auto: false, price: 150,
        startReserve: 30, maxReserve: 72, pickup: 12, ammoPrice: 30,
        kick: 12, shake: 1.6, muzzle: 12, color: '#ffd070',
      },
      smg: {
        name: 'SMG', dmg: 11, interval: 0.065, mag: 35, reload: 1.5, spread: 0.1,
        pellets: 1, speed: 400, life: 0.6, auto: true, price: 300,
        startReserve: 105, maxReserve: 280, pickup: 35, ammoPrice: 55,
        kick: 4, shake: 0.7, muzzle: 15, color: '#fff0a0',
      },
      shotgun: {
        name: 'Shotgun', dmg: 12, interval: 0.8, mag: 6, reload: 1.9, spread: 0.26,
        pellets: 8, speed: 330, life: 0.45, auto: false, price: 350,
        startReserve: 18, maxReserve: 48, pickup: 6, ammoPrice: 40,
        kick: 22, shake: 2.4, muzzle: 19, color: '#ffd37a',
      },
      rifle: {
        name: 'Assault Rifle', dmg: 15, interval: 0.095, mag: 30, reload: 1.7, spread: 0.07,
        pellets: 1, speed: 420, life: 0.8, auto: true, price: 500,
        startReserve: 90, maxReserve: 240, pickup: 30, ammoPrice: 60,
        kick: 7, shake: 1.0, muzzle: 19, color: '#fff0a0',
      },
      sniper: {
        name: 'Sniper Rifle', dmg: 120, interval: 1.1, mag: 5, reload: 2.2, spread: 0.004,
        pellets: 1, speed: 700, life: 1.2, auto: false, price: 650, pierce: 3,
        startReserve: 20, maxReserve: 40, pickup: 5, ammoPrice: 70,
        kick: 26, shake: 3.0, muzzle: 29, color: '#bfe8ff',
      },
      rocket: {
        name: 'Rocket Launcher', dmg: 40, interval: 1.3, mag: 2, reload: 2.4, spread: 0.01,
        pellets: 1, speed: 210, life: 2.0, auto: false, price: 900,
        explosive: { radius: 44, dmg: 110 },
        startReserve: 8, maxReserve: 20, pickup: 3, ammoPrice: 90,
        kick: 30, shake: 4.0, muzzle: 26, color: '#ffb050',
      },
      // No ammo at all: it builds up heat and locks for a couple of seconds when it overheats.
      minigun: {
        name: 'Minigun', dmg: 8, interval: 0.05, mag: 1, reload: 0, spread: 0.13, heat: true, heatPerShot: 0.0125,
        pellets: 1, speed: 430, life: 0.65, auto: true, price: 1200,
        startReserve: 0, maxReserve: 0, pickup: 0, ammoPrice: 0,
        kick: 2, shake: 0.6, muzzle: 20, color: '#ffe9a0',
      },
      // Burns on fuel (the tank counts down in "mag"). Canisters drop from big zombies and bosses.
      flamethrower: {
        name: 'Flamethrower', dmg: 3.6, interval: 0.07, mag: 100, reload: 0, spread: 0.27, flame: true, fuel: 0.7, burnDps: 8.5, burnTime: 3,
        pellets: 2, speed: 190, life: 0.44, auto: true, price: 800,
        startReserve: 0, maxReserve: 0, pickup: 0, ammoPrice: 60,
        kick: 1, shake: 0.3, muzzle: 14, color: 'flame',
      },
    },
    // Loadout-only guns (unlocked with Loadout Coins, chosen as your starting weapon). Never sold in the in-run shop.
    LD_WEAPONS: {
      machinepistol: { name: 'Machine Pistol', dmg: 9, interval: 0.085, mag: 20, reload: 1.3, spread: 0.12, pellets: 1, speed: 380, life: 0.55, auto: true, price: 0, startReserve: 80, maxReserve: 200, pickup: 20, ammoPrice: 40, kick: 4, shake: 0.6, muzzle: 12, color: '#fff0a0' },
      marksmanpistol: { name: 'Marksman Pistol', dmg: 34, interval: 0.32, mag: 10, reload: 1.3, spread: 0.008, pellets: 1, speed: 450, life: 1.0, auto: false, price: 0, pierce: 2, startReserve: 40, maxReserve: 100, pickup: 10, ammoPrice: 35, kick: 8, shake: 1.0, muzzle: 12, color: '#bfe8ff' },
      handcannon: { name: 'Hand Cannon', dmg: 100, interval: 0.85, mag: 5, reload: 2.0, spread: 0.015, pellets: 1, speed: 420, life: 0.9, auto: false, price: 0, startReserve: 20, maxReserve: 45, pickup: 5, ammoPrice: 60, kick: 20, shake: 2.4, muzzle: 16, color: '#ffb050' },
      microsmg: { name: 'Micro SMG', dmg: 8, interval: 0.05, mag: 25, reload: 1.2, spread: 0.14, pellets: 1, speed: 390, life: 0.5, auto: true, price: 0, startReserve: 100, maxReserve: 250, pickup: 25, ammoPrice: 50, kick: 3, shake: 0.6, muzzle: 13, color: '#fff0a0' },
      tacticalsmg: { name: 'Tactical SMG', dmg: 13, interval: 0.075, mag: 32, reload: 1.4, spread: 0.07, pellets: 1, speed: 410, life: 0.65, auto: true, price: 0, startReserve: 96, maxReserve: 256, pickup: 32, ammoPrice: 58, kick: 4, shake: 0.7, muzzle: 15, color: '#fff0a0' },
      heavysmg: { name: 'Heavy SMG', dmg: 18, interval: 0.1, mag: 40, reload: 1.8, spread: 0.09, pellets: 1, speed: 420, life: 0.7, auto: true, price: 0, startReserve: 120, maxReserve: 280, pickup: 40, ammoPrice: 65, kick: 6, shake: 0.9, muzzle: 17, color: '#ffe08a' },
      pdw: { name: 'PDW', dmg: 14, interval: 0.07, mag: 50, reload: 2.0, spread: 0.08, pellets: 1, speed: 410, life: 0.65, auto: true, price: 0, startReserve: 150, maxReserve: 300, pickup: 50, ammoPrice: 70, kick: 4, shake: 0.7, muzzle: 15, color: '#fff0a0' },
      sawnoff: { name: 'Sawn-Off', dmg: 11, interval: 0.55, mag: 2, reload: 1.5, spread: 0.4, pellets: 10, speed: 320, life: 0.35, auto: false, price: 0, startReserve: 16, maxReserve: 40, pickup: 4, ammoPrice: 40, kick: 24, shake: 2.6, muzzle: 19, color: '#ffd37a' },
      pump: { name: 'Pump Shotgun', dmg: 14, interval: 0.7, mag: 8, reload: 2.2, spread: 0.22, pellets: 7, speed: 340, life: 0.5, auto: false, price: 0, startReserve: 24, maxReserve: 56, pickup: 8, ammoPrice: 45, kick: 20, shake: 2.2, muzzle: 19, color: '#ffd37a' },
      slug: { name: 'Slug Shotgun', dmg: 90, interval: 0.9, mag: 6, reload: 2.0, spread: 0.02, pellets: 1, speed: 380, life: 0.6, auto: false, price: 0, pierce: 2, startReserve: 18, maxReserve: 42, pickup: 6, ammoPrice: 50, kick: 24, shake: 2.6, muzzle: 19, color: '#ffc070' },
      autoshotgun: { name: 'Auto Shotgun', dmg: 9, interval: 0.28, mag: 10, reload: 2.3, spread: 0.3, pellets: 6, speed: 330, life: 0.42, auto: true, price: 0, startReserve: 30, maxReserve: 80, pickup: 10, ammoPrice: 60, kick: 14, shake: 1.8, muzzle: 19, color: '#ffd37a' },
      carbine: { name: 'Carbine', dmg: 12, interval: 0.08, mag: 30, reload: 1.5, spread: 0.05, pellets: 1, speed: 420, life: 0.75, auto: true, price: 0, startReserve: 90, maxReserve: 240, pickup: 30, ammoPrice: 52, kick: 5, shake: 0.8, muzzle: 17, color: '#fff0a0' },
      battlerifle: { name: 'Battle Rifle', dmg: 28, interval: 0.18, mag: 20, reload: 1.9, spread: 0.035, pellets: 1, speed: 480, life: 0.85, auto: true, price: 0, startReserve: 60, maxReserve: 160, pickup: 20, ammoPrice: 75, kick: 12, shake: 1.5, muzzle: 21, color: '#ffe08a' },
      marksmanrifle: { name: 'Marksman Rifle', dmg: 55, interval: 0.4, mag: 10, reload: 1.9, spread: 0.012, pellets: 1, speed: 560, life: 1.0, auto: false, price: 0, pierce: 2, startReserve: 40, maxReserve: 90, pickup: 10, ammoPrice: 80, kick: 14, shake: 1.8, muzzle: 22, color: '#bfe8ff' },
      grenadelauncher: { name: 'Grenade Launcher', dmg: 15, interval: 0.9, mag: 4, reload: 2.4, spread: 0.02, pellets: 1, speed: 165, life: 1.2, auto: false, price: 0, explosive: { radius: 34, dmg: 70 }, startReserve: 12, maxReserve: 28, pickup: 4, ammoPrice: 70, kick: 18, shake: 2.8, muzzle: 20, color: '#ffb050' },
      railgun: { name: 'Railgun', dmg: 220, interval: 1.6, mag: 3, reload: 2.8, spread: 0, pellets: 1, speed: 900, life: 1.0, auto: false, price: 0, pierce: 6, startReserve: 12, maxReserve: 30, pickup: 3, ammoPrice: 100, kick: 26, shake: 3.4, muzzle: 30, color: '#80f0ff' },
    },
    FUEL: { canister: 40, bruteChance: 0.6, bloaterChance: 0.4 },

    ZOMBIES: {
      walker: { name: 'Walker', hp: 40, speed: 26, dmg: 8, radius: 5, coins: [3, 6], score: 10 },
      runner: { name: 'Runner', hp: 24, speed: 52, dmg: 6, radius: 4.5, coins: [2, 5], score: 15 },
      brute: { name: 'Brute', hp: 170, speed: 19, dmg: 20, radius: 8, coins: [15, 25], score: 50 },
      crawler: { name: 'Crawler', hp: 18, speed: 44, dmg: 5, radius: 3.8, coins: [1, 3], score: 12 },
      spitter: { name: 'Spitter', hp: 32, speed: 24, dmg: 9, radius: 5, coins: [6, 10], score: 30 },
      bloater: { name: 'Bloater', hp: 90, speed: 17, dmg: 10, radius: 7.5, coins: [8, 14], score: 35 },
      // New enemies (Survival only). Riot: armoured from the front. Screamer: keeps its distance and enrages the horde. Leaper: pounces.
      riot: { name: 'Riot', hp: 120, speed: 22, dmg: 14, radius: 6.5, coins: [12, 20], score: 45, armor: true },
      screamer: { name: 'Screamer', hp: 45, speed: 30, dmg: 6, radius: 5, coins: [10, 16], score: 40 },
      leaper: { name: 'Leaper', hp: 50, speed: 34, dmg: 12, radius: 5, coins: [8, 14], score: 35 },
      // Mid-bosses (waves 5, 15, 25, 35, 45).
      mb1: { name: 'The Gravedigger', hp: 750, speed: 21, dmg: 20, radius: 10, coins: [70, 100], score: 500, boss: true, mini: true },
      mb2: { name: 'Plague Carrier', hp: 1600, speed: 19, dmg: 24, radius: 10, coins: [110, 150], score: 900, boss: true, mini: true },
      mb3: { name: 'The Warlord', hp: 2700, speed: 21, dmg: 30, radius: 11, coins: [170, 230], score: 1500, boss: true, mini: true },
      mb4: { name: 'The Stalker', hp: 3600, speed: 26, dmg: 32, radius: 10, coins: [230, 300], score: 2200, boss: true, mini: true },
      mb5: { name: 'The Abomination', hp: 5800, speed: 21, dmg: 38, radius: 13, coins: [330, 420], score: 3500, boss: true, mini: true },
      // Bosses (see BOSSES). hp here is the base; it grows with the wave number.
      boss1: { name: 'The Warden', hp: 2000, speed: 20, dmg: 28, radius: 13, coins: [160, 200], score: 1000, boss: true },
      boss2: { name: 'Brood Mother', hp: 3000, speed: 18, dmg: 30, radius: 12, coins: [240, 300], score: 2000, boss: true },
      boss3: { name: 'The Howler', hp: 4200, speed: 24, dmg: 34, radius: 11, coins: [320, 400], score: 3000, boss: true },
      boss4: { name: 'The Juggernaut', hp: 5600, speed: 17, dmg: 40, radius: 15, coins: [420, 520], score: 4000, boss: true },
      boss5: { name: 'Patient Zero', hp: 8000, speed: 23, dmg: 44, radius: 13, coins: [600, 800], score: 6000, boss: true },
    },

    // Special rounds: bought in the shop as extra stock, switched with B. One round is used per shot (not for the minigun, flamethrower or rockets).
    SPECIAL_ORDER: ['inc', 'ap', 'exp'],
    SPECIAL: {
      inc: { name: 'Incendiary', n: 30, price: 60, max: 90, color: '#ff8a30', desc: 'Sets zombies on fire' },
      ap: { name: 'Armour-Piercing', n: 30, price: 80, max: 90, color: '#7fd0ff', desc: 'Passes through 3 zombies, ignores riot armour' },
      exp: { name: 'Explosive', n: 20, price: 110, max: 60, color: '#ffd040', desc: 'Small blast where it hits' },
    },

    // A boss arrives every 10th wave of Survival, up to wave 50. Each has two attacks; every attack shows a warning first.
    BOSS_WAVES: { 5: 'mb1', 10: 'boss1', 15: 'mb2', 20: 'boss2', 25: 'mb3', 30: 'boss3', 35: 'mb4', 40: 'boss4', 45: 'mb5', 50: 'boss5' },
    BOSSES: {
      mb1: { tag: 'Charges you down and calls walkers', abil: ['charge', 'summon'], minions: ['walker', 'walker', 'crawler'], shock: null },
      mb2: { tag: 'Acid spray and calls bloaters', abil: ['acid', 'summon'], minions: ['bloater', 'crawler', 'crawler'], shock: null },
      mb3: { tag: 'Shockwave slam and calls riot zombies', abil: ['shock', 'summon'], minions: ['riot', 'walker', 'walker'], shock: { r: 175, rings: 1 } },
      mb4: { tag: 'Leaps onto you and screams', abil: ['leap', 'scream'], minions: [], shock: { r: 190, rings: 1, slow: 2 } },
      mb5: { tag: 'Leaps, slams, spits acid and calls a horde', abil: ['leap', 'shock', 'acid', 'summon'], minions: ['leaper', 'riot', 'spitter', 'runner'], shock: { r: 200, rings: 2 } },
      boss1: { tag: 'Shockwave slam and calls a horde of walkers', abil: ['shock', 'summon'], minions: ['walker', 'walker', 'runner'], shock: { r: 170, rings: 1 } },
      boss2: { tag: 'Acid spray and calls crawlers', abil: ['acid', 'summon'], minions: ['crawler', 'crawler', 'spitter'], shock: null },
      boss3: { tag: 'Scream shockwave and a charge', abil: ['scream', 'charge'], minions: [], shock: { r: 200, rings: 1, slow: 2.2 } },
      boss4: { tag: 'Double shockwave and calls runners', abil: ['shock', 'summon'], minions: ['runner', 'runner', 'spitter', 'bloater'], shock: { r: 190, rings: 2 } },
      boss5: { tag: 'Uses every attack and enrages at half health', abil: ['shock', 'summon', 'acid', 'charge'], minions: ['runner', 'crawler', 'spitter', 'brute'], shock: { r: 210, rings: 2 } },
    },

    // Build = trait modifiers + two abilities (keys Q and E).
    BUILD_ORDER: ['light', 'medium', 'heavy'],
    BUILDS: {
      light: {
        name: 'Light Build', key: 'L', tagline: 'Fast and fragile',
        radius: 4.6, scale: 0.94, jacket: '#d98a2b', jacketDark: '#a8661a',
        hpMul: 0.8, speedMul: 1.2, reloadMul: 0.85, damageTaken: 1, damageMul: 1, spreadMul: 1,
        ammoMul: 1, coinMul: 1, knockMul: 1.3,
        traits: ['+20% move speed', '15% faster reloads', '-20% max health'],
        abilities: ['dash', 'adrenaline'],
      },
      medium: {
        name: 'Medium Build', key: 'M', tagline: 'Balanced all-rounder',
        radius: 5, scale: 1, jacket: '#3b6ea8', jacketDark: '#2f5788',
        hpMul: 1, speedMul: 1, reloadMul: 1, damageTaken: 1, damageMul: 1, spreadMul: 0.8,
        ammoMul: 1.25, coinMul: 1.15, knockMul: 1,
        traits: ['-20% weapon spread', '+25% ammo from pickups', '+15% coins'],
        abilities: ['grenade', 'stim'],
      },
      heavy: {
        name: 'Heavy Build', key: 'H', tagline: 'Slow tank',
        radius: 6.2, scale: 1.16, jacket: '#6d6f78', jacketDark: '#4a4c54',
        hpMul: 1.5, speedMul: 0.88, reloadMul: 1, damageTaken: 0.85, damageMul: 1.1, spreadMul: 1,
        ammoMul: 1, coinMul: 1, knockMul: 0.35,
        traits: ['+50% max health', '-15% damage taken', '+10% weapon damage', '-12% move speed'],
        abilities: ['slam', 'ironskin'],
      },
    },

    ABILITIES: {
      dash: { name: 'Dash', cd: 4, desc: 'Burst forward, invulnerable while dashing' },
      adrenaline: { name: 'Adrenaline', cd: 20, dur: 5, desc: '5s of +35% speed and fire rate' },
      grenade: { name: 'Frag Grenade', cd: 8, desc: 'Lob a grenade at the cursor', radius: 40, dmg: 90 },
      stim: { name: 'Field Stim', cd: 25, dur: 4, desc: 'Heal 40 HP and move faster for 4s' },
      slam: { name: 'Ground Slam', cd: 10, desc: 'Shockwave that damages and stuns nearby zombies', radius: 50, dmg: 45 },
      ironskin: { name: 'Iron Skin', cd: 24, dur: 6, desc: '6s of 60% damage reduction' },
    },

    UPGRADES: [
      // Levels past 'soft' give a smaller bonus (see Player.upBonus), so the extra levels help late waves without breaking them.
      { id: 'health', name: 'Vitality', desc: '+25 max health (and heals 25)', max: 10, base: 50, step: 35 },
      { id: 'damage', name: 'Firepower', desc: '+12% weapon damage (+8% after level 6)', max: 10, base: 80, step: 50, per: 0.12, soft: 6, per2: 0.08 },
      { id: 'rate', name: 'Trigger Finger', desc: '+10% fire rate (+5% after level 5)', max: 8, base: 70, step: 45, per: 0.10, soft: 5, per2: 0.05 },
      { id: 'reload', name: 'Quick Hands', desc: '-10% reload time (-4% after level 5)', max: 7, base: 50, step: 35, per: 0.10, soft: 5, per2: 0.04 },
      { id: 'speed', name: 'Fleet Foot', desc: '+6% move speed (+3% after level 5)', max: 6, base: 60, step: 40, per: 0.06, soft: 5, per2: 0.03 },
      { id: 'mag', name: 'Extended Mags', desc: '+20% magazine size (+10% after level 4)', max: 6, base: 90, step: 60, per: 0.20, soft: 4, per2: 0.10 },
      { id: 'magnet', name: 'Scavenger', desc: '+30% pickup range', max: 4, base: 40, step: 40, per: 0.30, soft: 4, per2: 0.30 },
    ],

    HEAL_PRICE: 40,
    // Health regeneration: starts REGEN.delay seconds after the last hit, restoring rate x max HP per second.
    REGEN: { delay: 6, rate: 0.012 },

    // Throwable / placeable floor items.
    ITEMS: {
      grenade: { name: 'Grenade', key: 'G', max: 6, radius: 46, dmg: 130, range: 160 },
      mine: { name: 'Land Mine', key: 'F', max: 5, radius: 40, dmg: 125, arm: 0.8, trigger: 15 },
    },
  };
  // Loadout guns share the same data table so every weapon lookup works; they are not in WEAPON_ORDER (no shop slot).
  Object.assign(ZS.CFG.WEAPONS, ZS.CFG.LD_WEAPONS);
})();

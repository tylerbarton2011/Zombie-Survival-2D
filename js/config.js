/* Game balance and data tables. Tweak numbers here. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  ZS.CFG = {
    MAP_W: 1600,
    MAP_H: 1200,
    VIEW_H: 300, // internal render height in pixels (width follows window aspect)

    PLAYER: { speed: 72, hp: 100, radius: 5 },

    // Number keys 1..7 select weapons in this order.
    WEAPON_ORDER: ['pistol', 'revolver', 'smg', 'shotgun', 'rifle', 'sniper', 'rocket'],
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
    },

    ZOMBIES: {
      walker: { name: 'Walker', hp: 40, speed: 26, dmg: 8, radius: 5, coins: [3, 6], score: 10 },
      runner: { name: 'Runner', hp: 24, speed: 52, dmg: 6, radius: 4.5, coins: [2, 5], score: 15 },
      brute: { name: 'Brute', hp: 170, speed: 19, dmg: 20, radius: 8, coins: [15, 25], score: 50 },
      crawler: { name: 'Crawler', hp: 18, speed: 44, dmg: 5, radius: 3.8, coins: [1, 3], score: 12 },
      spitter: { name: 'Spitter', hp: 32, speed: 24, dmg: 9, radius: 5, coins: [6, 10], score: 30 },
      bloater: { name: 'Bloater', hp: 90, speed: 17, dmg: 10, radius: 7.5, coins: [8, 14], score: 35 },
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
      { id: 'health', name: 'Vitality', desc: '+25 max health (and heals 25)', max: 6, base: 50, step: 35 },
      { id: 'damage', name: 'Firepower', desc: '+12% weapon damage', max: 6, base: 80, step: 50 },
      { id: 'rate', name: 'Trigger Finger', desc: '+10% fire rate', max: 5, base: 70, step: 45 },
      { id: 'reload', name: 'Quick Hands', desc: '-12% reload time', max: 5, base: 50, step: 35 },
      { id: 'speed', name: 'Fleet Foot', desc: '+6% move speed', max: 5, base: 60, step: 40 },
      { id: 'mag', name: 'Extended Mags', desc: '+20% magazine size', max: 4, base: 90, step: 60 },
      { id: 'magnet', name: 'Scavenger', desc: '+30% pickup range', max: 3, base: 40, step: 40 },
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
})();

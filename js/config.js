/* Game balance and data tables. Tweak numbers here. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  ZS.CFG = {
    MAP_W: 1600,
    MAP_H: 1200,
    VIEW_H: 300, // internal render height in pixels (width follows window aspect)

    PLAYER: { speed: 72, hp: 100, radius: 5 },

    WEAPON_ORDER: ['pistol', 'shotgun', 'rifle'],
    WEAPONS: {
      pistol: {
        name: 'Pistol', dmg: 20, interval: 0.26, mag: 12, reload: 1.0, spread: 0.035,
        pellets: 1, speed: 360, life: 0.9, auto: false, price: 0,
        startReserve: 48, maxReserve: 120, pickup: 12, ammoPrice: 25,
        kick: 6, shake: 0.8, muzzle: 11, color: '#ffe08a',
      },
      shotgun: {
        name: 'Shotgun', dmg: 12, interval: 0.8, mag: 6, reload: 1.9, spread: 0.26,
        pellets: 8, speed: 330, life: 0.45, auto: false, price: 250,
        startReserve: 18, maxReserve: 48, pickup: 6, ammoPrice: 40,
        kick: 22, shake: 2.4, muzzle: 19, color: '#ffd37a',
      },
      rifle: {
        name: 'Assault Rifle', dmg: 15, interval: 0.095, mag: 30, reload: 1.7, spread: 0.07,
        pellets: 1, speed: 420, life: 0.8, auto: true, price: 500,
        startReserve: 90, maxReserve: 240, pickup: 30, ammoPrice: 60,
        kick: 7, shake: 1.0, muzzle: 19, color: '#fff0a0',
      },
    },

    ZOMBIES: {
      walker: { name: 'Walker', hp: 40, speed: 26, dmg: 8, radius: 5, coins: [3, 6], score: 10 },
      runner: { name: 'Runner', hp: 24, speed: 52, dmg: 6, radius: 4.5, coins: [2, 5], score: 15 },
      brute: { name: 'Brute', hp: 170, speed: 19, dmg: 20, radius: 8, coins: [15, 25], score: 50 },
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
  };
})();

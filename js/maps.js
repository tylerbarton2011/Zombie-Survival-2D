/* Map definitions: layout, palette, props, atmosphere and difficulty. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  const FOREST_ROADS = [
    { x: 0, y: 584, w: 1600, h: 32, dir: 'h' },
    { x: 784, y: 0, w: 32, h: 1200, dir: 'v' },
    { x: 0, y: 230, w: 1600, h: 24, dir: 'h' },
    { x: 0, y: 950, w: 1600, h: 24, dir: 'h' },
  ];

  // x, y, w, h, door side
  const FOREST_HOUSES = [
    [560, 514, 72, 56, 'S'], [1000, 514, 88, 56, 'S'], [200, 514, 64, 56, 'S'],
    [480, 630, 72, 56, 'N'], [1020, 630, 56, 48, 'N'], [1300, 630, 88, 64, 'N'],
    [698, 360, 72, 56, 'E'], [830, 760, 72, 56, 'W'],
    [300, 266, 72, 56, 'N'], [1100, 266, 88, 64, 'N'],
    [560, 160, 72, 56, 'S'], [1300, 160, 64, 56, 'S'],
    [350, 880, 72, 56, 'S'], [1150, 880, 88, 56, 'S'],
    [600, 988, 72, 56, 'N'], [1000, 988, 72, 56, 'N'],
  ];

  const MAPS = {
    // ---------------------------------------------------------------- 1
    forest: {
      id: 'forest', name: 'Pine Hollow', level: 1, diffLabel: 'Easy',
      tagline: 'A quiet forest town. Plenty of cover and loot.',
      seed: 20241203, bodyClass: 'map-forest',
      roads: FOREST_ROADS,
      houses: { fixed: FOREST_HOUSES, ruin: 0 },
      trees: { count: 360, clumps: 10, border: true, variants: [0, 1, 2, 3], burnChance: 0 },
      props: {},
      ground: {
        tiles: ['#3f7a3a', '#437f3d', '#3a7236', '#468541'], blades: ['#2f6a2f', '#559a4c'], bladeDensity: 30,
        flowers: true, rocks: true, shadow: 0.22,
        road: '#46464e', roadDark: '#3d3d45', roadLight: '#53535c', curb: '#6d6d75', dash: '#d6c24a', cracks: 60, potholes: 0,
        floor: '#a8794a', plank: '#8e6339', wall: '#6b533f', wallHi: '#8b6f55', wallLo: '#4a3a2c', soot: 0,
      },
      roofCols: ['#a8452f', '#7d4a32', '#4f5f6b', '#8a3a3a', '#6b5a3a'],
      ambient: { tint: null, ash: 0, embers: 0 },
      mini: { grass: '#2d5a2d', tree: '#1f451f', road: '#7a7a82', house: '#c28a5a' },
      mods: { hp: 1, speed: 1, dmg: 1, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
      notes: ['Standard zombie strength', 'Standard rewards'],
    },

    // ---------------------------------------------------------------- 2
    town: {
      id: 'town', name: 'Ashbury Town', level: 2, diffLabel: 'Hard',
      tagline: 'A ruined suburb. Wrecked cars, broken walls, fires burning.',
      seed: 7770042, bodyClass: 'map-town',
      roads: [
        { x: 0, y: 284, w: 1600, h: 32, dir: 'h' },
        { x: 0, y: 584, w: 1600, h: 32, dir: 'h' },
        { x: 0, y: 884, w: 1600, h: 32, dir: 'h' },
        { x: 384, y: 0, w: 32, h: 1200, dir: 'v' },
        { x: 784, y: 0, w: 32, h: 1200, dir: 'v' },
        { x: 1184, y: 0, w: 32, h: 1200, dir: 'v' },
      ],
      houses: { scatter: 24, ruin: 0.4 },
      trees: { count: 110, clumps: 3, border: true, variants: [0, 2, 4, 4, 1], burnChance: 0.04 },
      props: { cars: 26, barrels: 16, barriers: 9, rubble: 40, bones: 6, craters: 0, blood: 40, fireChance: 0.22, fires: 3 },
      ground: {
        tiles: ['#59693a', '#546335', '#4c5b30', '#5e6e3e'], blades: ['#3d4a22', '#7a7a3a'], bladeDensity: 24,
        flowers: false, rocks: true, shadow: 0.3, patches: { col: '#6a5a3a', alt: '#4f4a38', count: 46, size: 18 },
        road: '#3b3b42', roadDark: '#2e2e35', roadLight: '#4a4a52', curb: '#5a5a60', dash: '#a8964a', cracks: 220, potholes: 24,
        floor: '#8a6a42', plank: '#6e4f2e', wall: '#5a4a3c', wallHi: '#76624f', wallLo: '#3a2e24', soot: 26,
      },
      roofCols: ['#7a4030', '#5e4636', '#46525c', '#6a3636', '#574a32'],
      ambient: { tint: 'rgba(70,55,20,0.16)', ash: 26, embers: 0 },
      mini: { grass: '#4a5a30', tree: '#34401f', road: '#6a6a72', house: '#a8744a' },
      mods: { hp: 1.25, speed: 1.05, dmg: 1.1, count: 1.3, interval: 0.85, alive: 4, coins: 1.25, score: 1.5 },
      notes: ['+25% zombie health', '+30% zombies per wave', '+25% coins, x1.5 score'],
    },

    // ---------------------------------------------------------------- 3
    waste: {
      id: 'waste', name: 'Ground Zero', level: 3, diffLabel: 'Nightmare',
      tagline: 'A burning wasteland. Scorched earth, craters and no mercy.',
      seed: 666013, bodyClass: 'map-waste',
      roads: [
        { x: 0, y: 560, w: 1600, h: 48, dir: 'h' },
        { x: 760, y: 0, w: 48, h: 1200, dir: 'v' },
        { x: 0, y: 190, w: 600, h: 24, dir: 'h' },
        { x: 1000, y: 190, w: 600, h: 24, dir: 'h' },
        { x: 0, y: 960, w: 480, h: 24, dir: 'h' },
        { x: 1120, y: 960, w: 480, h: 24, dir: 'h' },
        { x: 300, y: 214, w: 24, h: 346, dir: 'v' },
        { x: 1280, y: 608, w: 24, h: 352, dir: 'v' },
      ],
      houses: { scatter: 12, ruin: 0.8 },
      trees: { count: 90, clumps: 4, border: true, variants: [4, 5, 5], burnChance: 0.22 },
      props: { cars: 34, barrels: 20, barriers: 12, rubble: 80, bones: 34, craters: 16, blood: 90, fireChance: 0.35, fires: 12 },
      ground: {
        tiles: ['#3b3430', '#363029', '#41392f', '#2f2926'], blades: ['#1d1917', '#5c4a3e'], bladeDensity: 34,
        flowers: false, rocks: true, shadow: 0.4, patches: { col: '#241f1c', alt: '#4a3a30', count: 60, size: 22 },
        lava: { count: 120, rim: '#1a0d08', core: '#ff6a1a', glow: '#ffb050' },
        road: '#2b2b2f', roadDark: '#1f1f23', roadLight: '#38383d', curb: '#4a4a4e', dash: '#7a6a3a', cracks: 260, potholes: 40,
        floor: '#5a4632', plank: '#42301f', wall: '#3a2f2a', wallHi: '#52443c', wallLo: '#201814', soot: 60,
      },
      roofCols: ['#2a2220', '#33281f', '#262a2e', '#3a2420'],
      ambient: { tint: 'rgba(150,30,10,0.24)', ash: 55, embers: 28 },
      mini: { grass: '#3a2f28', tree: '#1a1412', road: '#55555a', house: '#7a5a42' },
      mods: { hp: 1.6, speed: 1.1, dmg: 1.25, count: 1.6, interval: 0.7, alive: 10, coins: 1.6, score: 2 },
      notes: ['+60% zombie health, faster zombies', '+60% zombies per wave, spawn quicker', '+60% coins, x2 score'],
    },

    // ---------------------------------------------------------------- 4
    frost: {
      id: 'frost', name: 'Frostbite Yard', level: 2, diffLabel: 'Hard',
      tagline: 'A frozen freight yard. Deep snow, icy roads and zombies that hit fast.',
      seed: 1224018, bodyClass: 'map-frost',
      roads: [
        { x: 0, y: 300, w: 1600, h: 28, dir: 'h' },
        { x: 0, y: 880, w: 1600, h: 28, dir: 'h' },
        { x: 520, y: 0, w: 28, h: 1200, dir: 'v' },
        { x: 1060, y: 0, w: 28, h: 1200, dir: 'v' },
        { x: 0, y: 590, w: 520, h: 20, dir: 'h' },
        { x: 1088, y: 590, w: 512, h: 20, dir: 'h' },
      ],
      houses: { scatter: 18, ruin: 0.3 },
      trees: { count: 170, clumps: 6, border: true, variants: [1, 3, 3, 1], burnChance: 0 },
      props: { cars: 16, barrels: 12, barriers: 12, rubble: 22, bones: 8, craters: 0, blood: 22, fireChance: 0.12, fires: 2 },
      ground: {
        tiles: ['#dde5ed', '#d4dde7', '#cdd7e2', '#e4ebf2'], blades: ['#aebfd0', '#f2f7fb'], bladeDensity: 20,
        flowers: false, rocks: true, shadow: 0.2, patches: { col: '#9aa8b8', alt: '#bcc7d4', count: 52, size: 20 },
        road: '#4a4f58', roadDark: '#40454e', roadLight: '#5b616b', curb: '#aeb8c4', dash: '#c9b94a', cracks: 90, potholes: 8,
        floor: '#8a8a86', plank: '#6c6a66', wall: '#656b75', wallHi: '#868e9a', wallLo: '#444a54', soot: 0,
      },
      roofCols: ['#59646f', '#7a838d', '#48515b', '#6d7985'],
      ambient: { tint: 'rgba(140,185,240,0.13)', ash: 80, embers: 0, snow: true },
      mini: { grass: '#c0ccd8', tree: '#2a4a3a', road: '#7a808a', house: '#8a909a' },
      mods: { hp: 1.2, speed: 1.08, dmg: 1.15, count: 1.25, interval: 0.85, alive: 3, coins: 1.25, score: 1.4 },
      notes: ['+20% zombie health, slightly faster', '+25% zombies per wave', '+25% coins, x1.4 score'],
    },

    // ---------------------------------------------------------------- 5
    farm: {
      id: 'farm', name: 'Sunset Farm', level: 1, diffLabel: 'Easy',
      tagline: 'A quiet farm at golden hour. Open fields, barns and plenty of room to run.',
      seed: 5150911, bodyClass: 'map-farm',
      roads: [
        { x: 0, y: 600, w: 1600, h: 30, dir: 'h' },
        { x: 800, y: 0, w: 30, h: 1200, dir: 'v' },
        { x: 200, y: 200, w: 600, h: 20, dir: 'h' },
        { x: 830, y: 950, w: 600, h: 20, dir: 'h' },
      ],
      houses: { scatter: 10, ruin: 0 },
      trees: { count: 110, clumps: 7, border: true, variants: [0, 1, 2], burnChance: 0 },
      props: { cars: 5, barrels: 8, barriers: 14, rubble: 4, bones: 4, craters: 0, blood: 8, fireChance: 0, fires: 0 },
      ground: {
        tiles: ['#9ca64a', '#a5ad4f', '#94a044', '#aab456'], blades: ['#c9a83a', '#7f9a3a'], bladeDensity: 34,
        flowers: true, rocks: true, shadow: 0.26, patches: { col: '#c8a23c', alt: '#7a9a3a', count: 70, size: 26 },
        road: '#8a6a44', roadDark: '#7a5c3a', roadLight: '#9a7a52', curb: '#6e5434', dash: '#8a6a44', cracks: 0, potholes: 0,
        floor: '#b08850', plank: '#8e6a3a', wall: '#8a3a2a', wallHi: '#a85a44', wallLo: '#5e2a1e', soot: 0,
      },
      roofCols: ['#9a3a2a', '#7a4a32', '#b0603a', '#6e5a3a'],
      ambient: { tint: 'rgba(255,170,70,0.14)', ash: 26, embers: 0, motes: true },
      mini: { grass: '#8c9a40', tree: '#4a6a2a', road: '#a08460', house: '#b0603a' },
      mods: { hp: 0.85, speed: 0.97, dmg: 0.9, count: 0.85, interval: 1.15, alive: -2, coins: 0.9, score: 0.8 },
      notes: ['-15% zombie health, fewer zombies', 'Slower waves, a good first map', '-10% coins, x0.8 score'],
    },
    // ---------------------------------------------------------------- 6
    metro: {
      id: 'metro', name: 'The Undercity', level: 4, diffLabel: 'Nightmare',
      tagline: 'Flooded metro tunnels in the dark. Tight corridors and nowhere to hide.',
      seed: 1313666, bodyClass: 'map-metro',
      roads: [
        { x: 0, y: 380, w: 1600, h: 40, dir: 'h' },
        { x: 0, y: 800, w: 1600, h: 40, dir: 'h' },
        { x: 400, y: 0, w: 28, h: 1200, dir: 'v' },
        { x: 1180, y: 0, w: 28, h: 1200, dir: 'v' },
      ],
      houses: { scatter: 26, ruin: 0.15 },
      trees: { count: 0, clumps: 1, border: true, variants: [5], burnChance: 0 },
      props: { cars: 8, barrels: 18, barriers: 22, rubble: 40, bones: 24, craters: 0, blood: 60, fireChance: 0.05, fires: 2 },
      ground: {
        tiles: ['#2c3236', '#292f33', '#30373b', '#262b2f'], blades: ['#1c2124', '#3c464b'], bladeDensity: 12,
        flowers: false, rocks: true, shadow: 0.35, patches: { col: '#161a1d', alt: '#2c4a4a', count: 60, size: 24 },
        road: '#202428', roadDark: '#181b1e', roadLight: '#2c3136', curb: '#4a5258', dash: '#8a7a2a', cracks: 200, potholes: 20,
        floor: '#3a3f42', plank: '#2e3235', wall: '#40464a', wallHi: '#5a6268', wallLo: '#22262a', soot: 0,
      },
      roofCols: ['#30363a', '#3a4146', '#262b2f', '#343c40'],
      ambient: { tint: 'rgba(20,50,60,0.22)', ash: 20, embers: 0, dark: 120 },
      mini: { grass: '#262b2f', tree: '#161a1d', road: '#4a5258', house: '#5a6268' },
      mods: { hp: 1.7, speed: 1.12, dmg: 1.3, count: 1.7, interval: 0.65, alive: 12, coins: 1.6, score: 2.5 },
      notes: ['+70% zombie health, much faster', '+70% zombies, spawn very quickly', 'Dark: small light radius (optional in Settings)', '+60% coins, x2.5 score'],
    },


    // ---------------------------------------------------------------- Story only (Part 2): Sunset Farm, five years after the outbreak
    farm5: {
      id: 'farm5', name: 'Sunset Farm', story: true, farmstead: true, level: 2, diffLabel: 'Story',
      tagline: 'The farm, five years on. Boarded up, fenced in and still standing.',
      seed: 5150912, bodyClass: 'map-farm',
      roads: [
        { x: 0, y: 590, w: 1600, h: 34, dir: 'h' },
        { x: 800, y: 624, w: 28, h: 576, dir: 'v' },
        { x: 800, y: 0, w: 28, h: 360, dir: 'v' },
      ],
      houses: { fixed: [
        [610, 410, 112, 78, 'S'],   // the farmhouse
        [1010, 400, 128, 92, 'W'],  // the barn
        [470, 700, 60, 48, 'E'],    // tool shed
        [900, 730, 52, 44, 'N'],    // chicken coop
        [1180, 720, 60, 50, 'W'],   // old garage
      ], ruin: 0 },
      farmstead: { yard: { x: 380, y: 270, w: 900, h: 700 } },
      trees: { count: 36, clumps: 4, border: true, variants: [0, 1, 2], burnChance: 0 },
      props: { cars: 2, barrels: 6, barriers: 0, rubble: 0, bones: 0, craters: 0, blood: 0, fireChance: 0, fires: 0 },
      ground: {
        tiles: ['#8a8a46', '#929148', '#838340', '#98974c'], blades: ['#b39542', '#6c7836'], bladeDensity: 30,
        flowers: false, rocks: true, shadow: 0.3, patches: { col: '#6a5636', alt: '#a38a3a', count: 45, size: 20 },
        road: '#7c5e3e', roadDark: '#6b5033', roadLight: '#8c6e4a', curb: '#5e4630', dash: '#7c5e3e', cracks: 10, potholes: 4,
        floor: '#8a6a40', plank: '#6e5230', wall: '#7a3a2a', wallHi: '#965444', wallLo: '#4e2218', soot: 1,
      },
      roofCols: ['#7a3226', '#5e4630', '#8a4a2e', '#4e4638'],
      ambient: { tint: 'rgba(255,150,80,0.12)', ash: 0, embers: 0, motes: true },
      mini: { grass: '#7a7a3e', tree: '#3e5a24', road: '#8c6e4a', house: '#8a4a2e' },
      mods: { hp: 1.05, speed: 1.0, dmg: 1.0, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
      notes: ['Story only'],
    },

    // ---------------------------------------------------------------- Story only (Part 2): the overgrown city
    overgrown: {
      id: 'overgrown', name: 'The Overgrowth', story: true, overgrown: true, level: 3, diffLabel: 'Story',
      tagline: 'A dead city the forest is taking back. Vines, moss and things that hide in the green.',
      seed: 6620417, bodyClass: 'map-town',
      roads: [
        { x: 0, y: 183, w: 1600, h: 34, dir: 'h' }, { x: 0, y: 583, w: 1600, h: 34, dir: 'h' }, { x: 0, y: 983, w: 1600, h: 34, dir: 'h' },
        { x: 283, y: 0, w: 34, h: 1200, dir: 'v' }, { x: 783, y: 0, w: 34, h: 1200, dir: 'v' }, { x: 1283, y: 0, w: 34, h: 1200, dir: 'v' },
      ],
      houses: { scatter: 30, ruin: 0.6 },
      trees: { count: 250, clumps: 14, border: true, variants: [0, 1, 2, 3, 4], burnChance: 0 },
      props: { cars: 22, barrels: 4, barriers: 6, rubble: 34, bones: 10, craters: 0, blood: 10, fireChance: 0, fires: 0 },
      ground: {
        tiles: ['#46683a', '#4c6e3e', '#406234', '#527444'], blades: ['#2c5a26', '#74a650'], bladeDensity: 64,
        flowers: true, rocks: true, shadow: 0.3, patches: { col: '#355a2a', alt: '#5e8a44', count: 150, size: 26 },
        road: '#4a4c48', roadDark: '#3e403c', roadLight: '#5a5c56', curb: '#5e6058', dash: '#8a8a56', cracks: 170, potholes: 14,
        floor: '#7a6a48', plank: '#5e5236', wall: '#5e5a48', wallHi: '#7a7660', wallLo: '#3a3828', soot: 0,
      },
      roofCols: ['#3e5a30', '#4a6a38', '#34502a', '#52623a'],
      ambient: { tint: 'rgba(120,190,150,0.17)', ash: 0, embers: 0, motes: true },
      mini: { grass: '#3e6234', tree: '#1e3a1a', road: '#5a5c56', house: '#6a7a50' },
      mods: { hp: 1.1, speed: 1.0, dmg: 1.0, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
      notes: ['Story only'],
    },

    // ---------------------------------------------------------------- Story only (Part 2): Black Ridge military facility
    ridge: {
      id: 'ridge', name: 'Black Ridge', story: true, facility: true, level: 4, diffLabel: 'Story',
      tagline: 'A military research facility in the frozen north. Walls, towers and guards.',
      seed: 3331907, bodyClass: 'map-frost', spawn: { x: 230, y: 1030 },
      roads: [
        { x: 0, y: 985, w: 1045, h: 30, dir: 'h' }, { x: 1015, y: 300, w: 30, h: 700, dir: 'v' }, { x: 600, y: 585, w: 870, h: 30, dir: 'h' },
      ],
      houses: { fixed: [
        [930, 150, 200, 130, 'S'],   // cell block
        [640, 170, 170, 90, 'S'],    // command building
        [1190, 170, 160, 90, 'S'],   // laboratory
        [640, 360, 130, 80, 'E'], [1290, 360, 130, 80, 'W'], // barracks
        [620, 650, 160, 110, 'N'],   // motor pool
        [1250, 650, 200, 150, 'N'],  // hangar
        [890, 770, 62, 50, 'N'], [1110, 770, 62, 50, 'N'], // guard shacks
      ], ruin: 0 },
      facility: { x: 560, y: 110, w: 940, h: 760 },
      trees: { count: 150, clumps: 6, border: true, variants: [1, 3, 3, 1], burnChance: 0 },
      props: { cars: 4, barrels: 8, barriers: 10, rubble: 10, bones: 4, craters: 0, blood: 18, fireChance: 0.08, fires: 1 },
      ground: {
        tiles: ['#dde5ed', '#d4dde7', '#cdd7e2', '#e4ebf2'], blades: ['#aebfd0', '#f2f7fb'], bladeDensity: 20,
        flowers: false, rocks: true, shadow: 0.2, patches: { col: '#9aa8b8', alt: '#bcc7d4', count: 40, size: 20 },
        road: '#4a4f58', roadDark: '#40454e', roadLight: '#5b616b', curb: '#aeb8c4', dash: '#c9b94a', cracks: 40, potholes: 3,
        floor: '#8a8e92', plank: '#6c7074', wall: '#5a6068', wallHi: '#7e8690', wallLo: '#3a4048', soot: 0,
      },
      roofCols: ['#3a4048', '#444c56', '#2e343c', '#505a64'],
      ambient: { tint: 'rgba(140,185,240,0.15)', ash: 90, embers: 0, snow: true },
      mini: { grass: '#c0ccd8', tree: '#2a4a3a', road: '#7a808a', house: '#6a727c' },
      mods: { hp: 1.15, speed: 1.0, dmg: 1.05, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
      notes: ['Story only'],
    },

    // ---------------------------------------------------------------- Story only (Part 2): Ground Zero, where it all began
    groundzero: {
      id: 'groundzero', name: 'Ground Zero', story: true, zero: true, level: 5, diffLabel: 'Story',
      tagline: 'The wasteland around the first outbreak, and the Sector Zero complex at its heart.',
      seed: 9917202, bodyClass: 'map-ash', spawn: { x: 170, y: 640 },
      roads: [ { x: 0, y: 625, w: 600, h: 30, dir: 'h' }, { x: 585, y: 300, w: 30, h: 700, dir: 'v' } ],
      houses: { fixed: [
        [620, 230, 200, 110, 'S'], [1080, 230, 180, 110, 'S'],
        [600, 830, 170, 120, 'N'], [1130, 830, 170, 120, 'N'],
      ], ruin: 0.5 },
      zero: { x: 560, y: 180, w: 780, h: 900, pit: { x: 950, y: 630, r: 120 } },
      trees: { count: 14, clumps: 2, border: false, variants: [0, 1, 2], burnChance: 1 },
      props: { cars: 8, barrels: 12, barriers: 8, rubble: 44, bones: 22, craters: 14, blood: 26, fireChance: 0.3, fires: 8 },
      ground: {
        tiles: ['#4a4440', '#443e3a', '#524a44', '#3e3834'], blades: ['#2e2a26', '#6a5e52'], bladeDensity: 8,
        flowers: false, rocks: true, shadow: 0.3, patches: { col: '#2a2624', alt: '#5e5248', count: 120, size: 30 },
        road: '#34322f', roadDark: '#2c2a28', roadLight: '#423f3b', curb: '#5a544c', dash: '#6a6040', cracks: 150, potholes: 16,
        floor: '#5a5248', plank: '#443c34', wall: '#4a443c', wallHi: '#6a6258', wallLo: '#2a2622', soot: 0.5,
      },
      roofCols: ['#2e2a26', '#383430', '#26221e', '#403a34'],
      ambient: { tint: 'rgba(255,90,60,0.18)', ash: 90, embers: 30 },
      mini: { grass: '#4a4440', tree: '#1a1816', road: '#5a5650', house: '#6a625a' },
      mods: { hp: 1.2, speed: 1.0, dmg: 1.1, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
      notes: ['Story only'],
    },

    // ---------------------------------------------------------------- Base Defence (not in the survival map list)
    base: {
      id: 'base', name: 'Fort Sentinel', level: 2, diffLabel: 'Base Defence', base: true, night: true,
      tagline: 'A fortified survivor camp. Hold it.',
      seed: 90210, bodyClass: 'map-base',
      roads: [
        { x: 784, y: 0, w: 32, h: 384, dir: 'v' }, { x: 784, y: 816, w: 32, h: 384, dir: 'v' },
        { x: 0, y: 592, w: 512, h: 32, dir: 'h' }, { x: 1088, y: 592, w: 512, h: 32, dir: 'h' },
      ],
      houses: { fixed: [], ruin: 0 },
      trees: { count: 300, clumps: 8, border: true, variants: [0, 1, 2, 3, 4], burnChance: 0.02 },
      props: { barrels: 6, rubble: 14, bones: 10, blood: 8, craters: 2 },
      ground: {
        tiles: ['#34502f', '#38552f', '#304a2c', '#3b5832'], blades: ['#27401f', '#486b3c'], bladeDensity: 34,
        flowers: false, rocks: true, shadow: 0.3, patches: { col: '#3a3426', alt: '#4a4230', count: 90, size: 20 },
        road: '#4a4538', roadDark: '#3b3729', roadLight: '#5a5444', curb: '#5a5444', dash: '#5a5444', cracks: 20, potholes: 6,
        floor: '#a8794a', plank: '#8e6339', wall: '#6b533f', wallHi: '#8b6f55', wallLo: '#4a3a2c', soot: 0,
      },
      roofCols: ['#4f5f6b'],
      ambient: { tint: 'rgba(8,16,48,0.16)', ash: 0, embers: 0 },
      mini: { grass: '#243a22', tree: '#182b17', road: '#6a6450', house: '#c28a5a' },
      mods: { hp: 1, speed: 1, dmg: 1, count: 1, interval: 1, alive: 0, coins: 1.25, score: 1 },
      notes: ['Defend the command building'],
    },
  };

  // The same farm after the horde has broken in: gate smashed, fires, blood, scorch marks (see js/farmstead.js). Same layout, so the swap is seamless.
  MAPS.farm5b = Object.assign({}, MAPS.farm5, { id: 'farm5b', damaged: true, farmstead: { yard: MAPS.farm5.farmstead.yard, damaged: true }, ambient: { tint: 'rgba(255,92,40,0.22)', ash: 46, embers: 8, motes: true } });

  ZS.MAPS = MAPS;
  ZS.MAP_ORDER = ['forest', 'town', 'waste', 'farm', 'frost', 'metro'];
})();

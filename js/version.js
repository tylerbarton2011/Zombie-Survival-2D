/* Game version and update notes. The version shown in the menu, the notes box and the desktop installer all come from here.
   Add a new entry at the TOP of CHANGELOG and bump VERSION when you release an update. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  ZS.VERSION = '2.38.3';
  ZS.CHANGELOG = [
    { v: '2.38.3', name: 'Story screen', notes: ['Story Mode chapters are now split into pages, one per part.'] },
    { v: '2.38.2', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.38.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.38.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.37.4', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.37.3', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.37.2', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.37.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.37.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.36.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.35.2', name: 'Story cover', notes: ['Story Mode has its own cover image and now sits in the middle of the Singleplayer menu.'] },
    { v: '2.35.1', name: 'Singleplayer & Story', notes: ['Story Mode now lives in the Singleplayer menu, next to Survival and Base Defence. The menu is now called Singleplayer & Story.'] },
    { v: '2.35.0', name: 'Story Mode', notes: ['Story Mode is here: a single-player campaign, Part 1 with three chapters. Find it on the main menu.', 'Story runs do not earn coins or leaderboard scores, and your normal progress is untouched.', 'Security fixes: banned accounts can no longer use co-op or friends, login lockouts are harder to abuse, and starting runs is rate limited.'] },
    { v: '2.34.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.34.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.33.0', name: 'Blood and more', notes: ['Blood now sprays in the direction you shot from, with longer splatters on the ground. The pool still forms when a zombie dies.', 'More groundwork for something new. Nothing else changes in the normal game yet.'] },
    { v: '2.32.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.32.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.31.3', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.31.2', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.31.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.31.0', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.30.5', name: 'Runners are easier to hit', notes: ['Only about one runner in four can dodge bullets now, they often fail to react, and the dodge is shorter and weaker with a much longer cooldown.'] },
    { v: '2.30.4', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.30.3', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.30.2', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.30.1', name: 'Behind the scenes', notes: ['More groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.30.0', name: 'Behind the scenes', notes: ['Groundwork for something new. Nothing changes in the normal game yet.'] },
    { v: '2.29.0', name: 'Even smarter zombies', notes: ['Zombies now surround you, each taking its own side, instead of queuing up.','Runners dodge bullets that are flying straight at them.','Some zombies learn to walk round mines, barbed wire and spikes, and run from grenades about to land.','In co-op, zombies prefer a badly hurt teammate.'] },
    { v: '2.28.0', name: 'Map bosses', notes: ['Every map now has its own 4 bosses on waves 10, 20, 30 and 40, each with its own zombie model and powers: Pine Hollow, Ashbury, Ground Zero, Sunset Farm, Frostbite Yard and The Undercity.','New attacks include root lines, gas clouds, a meat hook, mines, fire pillars, decoys, a tidal wave, ice walls closing in, and a boss that is invisible until hit.','Every attack shows a warning first. Mid-bosses (waves 5, 15, 25, 35, 45) and the wave 50 finale are unchanged.','Works in co-op.'] },
    { v: '2.27.1', name: 'Security and reliability fixes', notes: ['Loadout coins and leaderboard scores now need a run started on the server, with a score ceiling per wave and a time check, so replayed or made-up requests are refused.','Repeated wrong passwords and admin-key guesses are now temporarily blocked.','Saving stats, coins and votes at the same moment can no longer overwrite each other.','Temporary lobby and presence data now expires on its own.','Update Notes and the Suggestion Box both show on shorter windows. Logins still never expire.'] },
    { v: '2.27.0', name: 'Smarter zombies, key remapping, accessibility', notes: ['Zombies now curve round walls, some flank, and they spread out instead of walking in a line.','Change keys: rebind movement, reload, grenade, mine, trap, abilities and pause in Settings.','Accessibility: reduce flashing, colour-blind HUD, zombie outlines and a bigger HUD.','Auto-pause toggle, FPS counter, and the game-over screen shows coins to your next Loadout unlock.','The Suggestion Box now shows on shorter windows.'] },
    { v: '2.26.2', name: 'Fixes', notes: ['The server now refuses leaderboard scores for runs that start with a Loadout gun (it also checks the gun equipped on your account).','Old perk code removed.'] },
    { v: '2.26.1', name: 'Pixel-art Loadout guns', notes: ['Loadout gun pictures redrawn as detailed pixel art in the same style as the in-game sprites.'] },
    { v: '2.26.0', name: 'Loadout and wave events', notes: ['New Loadout button: unlock 25 guns (5 per category) with Loadout coins and pick your starting weapon. Solo Survival only.','Loadout coins are separate from in-run coins and scale with your score.','Starting guns with no shop slot use key 0. Runs that start with a non-pistol gun are not posted to the leaderboard.','New wave events in solo Survival: Meteor Shower, Supply Drop and Blood Moon.','Perks removed. The shop now opens on the Upgrades page.','Item row shows plain [G] [F] [V] keys.'] },
    { v: '2.25.0', name: 'UI polish', notes: ['Map select fits on one screen.','Clearer HUD: owned weapons stand out, tidier item row and wave banner. New RELOAD / NO AMMO / LOW FUEL cue.','Pause menu now has Settings and a full Controls list.','Settings are grouped into Audio, Gameplay and Look.','Game over shows special zombies killed and your perks. Shop greys out items you cannot afford.'] },
    { v: '2.24.0', name: 'Admin tools', notes: ['Admin dashboard: games per map over the last 14 days (chart) and a player look-up.','Announcements can be scheduled with a start and end date (UTC). Scheduled ones show as scheduled in the admin list and appear on the menu only while live.'] },
    { v: '2.23.0', name: 'Co-op roles', notes: ['Pick a role in the co-op lobby: Medic (2x faster revives, heals nearby teammates), Engineer (traps 25% cheaper, +1 capacity), Scout (+10% speed, bigger pickup range). Roles are optional and stack with your build.'] },
    { v: '2.22.0', name: 'Spectate', notes: ['In co-op, when you are down you spectate a teammate. Press the left / right arrow keys to switch who you watch.'] },
    { v: '2.21.0', name: 'Daily goals', notes: ['The Daily Challenge now explains itself on the mode screen: today\'s map, both twists and three goals.','Each day has 3 goals (reach a wave, kill zombies, score, kill map zombies, survive minutes, accuracy). They are checked at the end of your run, with a streak for days you complete all 3.'] },
    { v: '2.20.0', name: 'Map zombies', notes: ['Every survival map now has its own special zombie: Mossy (Pine Hollow), Toxic (Ashbury), Charred (Ground Zero), Scarecrow (Sunset Farm), Frozen (Frostbite Yard), Shade (The Undercity). They show as tinted zombies and appear more often in later waves. Listed on the map cards.'] },
    { v: '2.19.0', name: 'Perks', notes: ['After every wave pick 1 of 3 free perks (Bloodthirst, Hollow Points, Trigger Happy, Quick Fingers, Light Feet, Thick Skin, Treasure Hunter, Tough Guy, Last Stand). Perks last for the run and stack. New Perks page in the shop. Works in co-op.'] },
    { v: '2.18.0', name: 'Shop pages', notes: ['The shop is split into pages: Guns, Upgrades, and Ammo & Traps. Click a tab or use the left/right arrow keys. Prices and buying are unchanged.'] },
    { v: '2.17.1', name: 'Base key hints', notes: ['Base Defence now always shows its keys: N Shop (Armoury), B Build, Enter Start wave, H Help.'] },
    { v: '2.17.0', name: 'Two new maps', notes: [
      'Sunset Farm: a new easy map (golden hour, fields and barns). Achievement: Harvest Home.',
      'The Undercity: a new nightmare map of dark flooded tunnels with a small light radius (switch it off in Settings > Dark maps). Achievement: Rock Bottom.',
      'Map select is now a 3x2 grid with the new maps along the bottom.',
      'Snow, leaves and dust are now tied to the map instead of moving with the screen.',
      'The map edge now has a red warning band and hazard stripes, glowing when you get close.',
      'Only one kind of weather at a time: snow, leaves and ash pause while rain, storm or fog is on.',
    ] },
    { v: '2.16.0', name: 'Admin dashboard', notes: ['Owner-only dashboard on the admin page: players, games per day, most played maps, and ban / mute tools.'] },
    { v: '2.15.0', name: 'Frostbite Yard and weather', notes: [
      'New 4th map: Frostbite Yard, a snowy freight yard (harder than Town, easier than Ground Zero) with its own achievement, Cold Snap.',
      'Survival weather from wave 2: rain, thunderstorms with lightning, and fog. Cosmetic only; shown in the wave banner. Sandbox has a Weather button.',
      'Fix: the seasonal look (snow, leaves, tint) was only showing in the menu and now shows in the game too.',
    ] },
    { v: '2.14.0', name: 'Killcam', notes: ['After you die, press Watch killcam on the game over screen to replay your last 6 seconds, in slow motion for the final moments. Space or a click skips it.'] },
    { v: '2.13.0', name: 'Profiles and filters', notes: [
      'Player profiles: games, kills, play time, bosses, accuracy, achievements and your best score and rank on each map. Open yours from your account, or click any name on the leaderboard.',
      'Leaderboard filters by build (light, medium, heavy) and by period (today, this week, this month, all time).',
    ] },
    { v: '2.12.1', name: 'Trap keys', notes: ['Traps now use V to place and N to switch, so they no longer clash with co-op ping (C) and quick-chat (T).'] },
    { v: '2.12.0', name: 'Traps and turrets', notes: [
      'New shop items: Barbed Wire, Spike Strip, Fire Barrel and a placeable Auto Turret. Press V to place the selected one and N to switch.',
      'Wire slows and cuts zombies, spikes stab them, barrels burst into flames when they get close, and turrets shoot until their ammo runs out.',
      'Works in multiplayer too. Not used in Base Defence, which has its own structures.',
    ] },
    { v: '2.11.1', name: 'Seasonal hats', notes: [
      'Seasonal zombie hats redrawn as proper little items: knitted beanie, Santa hat, pumpkin, flower crown, sunglasses and leaf cap.',
      'New Settings option, Zombie hats, to turn just the hats off.',
      'The Riot zombie is back to its original look.',
    ] },
    { v: '2.11.0', name: 'More upgrades, real armour', notes: [
      'Upgrade levels raised: Vitality 10, Firepower 10, Trigger Finger 8, Quick Hands 7, Fleet Foot 6, Extended Mags 6, Scavenger 4. Levels past the old limit give a smaller bonus so late waves stay fair.',
    ] },
    { v: '2.10.0', name: 'Map polish', notes: [
      'Survival maps have richer ground: clumpy grass and dirt, tufts, pebbles, grimy roads with tyre tracks, oil and weeds, and softer shadows.',
      'Admins can post up to 5 announcements and remove each one.',
      'Smaller shop buttons, a smaller admin button at the bottom of the account page, and clearer panel borders.',
    ] },
    { v: '2.9.0', name: 'Admin accounts', notes: [
      'Accounts can be unlocked as admin with a secret code (owner only).',
      'Admins can edit, mark Planned/Done, clear reports on or delete ideas right in the Suggestion Box, and remove scores from the leaderboard.',
      'Admins can post an announcement that shows on the main menu.',
    ] },
    { v: '2.8.0', name: 'Seasons', notes: [
      'The game now follows the calendar: Winter (Dec-Feb) has snow, Spring (Mar-May) has petals and showers, Summer (Jun-Aug) has warm light and heat dust, Autumn (Sep-Nov) has falling leaves.',
      'Halloween week (24-31 Oct) and Christmas week (20-27 Dec) get their own look, and some zombies wear seasonal hats.',
      'Looks only: nothing changes your score or the leaderboard. Switch it off in Settings, or preview a season in Sandbox.',
    ] },
    { v: '2.7.0', name: 'Ideas get a status', notes: [
      'Ideas in the suggestion box can now be marked PLANNED or DONE, so you can see what is coming.',
    ] },
    { v: '2.6.0', name: 'Special ammo and gun buffs', notes: [
      'Three special rounds in the shop: Incendiary (sets zombies on fire), Armour-Piercing (goes through 3 zombies and ignores riot armour) and Explosive (small blast). Press B to switch. One round per shot.',
      'Flamethrower buffed: wider flame, more damage and stronger burn.',
      'Minigun buffed: it takes noticeably longer to overheat.',
    ] },
    { v: '2.5.0', name: 'New enemies and mid-bosses', notes: [
      'Riot zombies (wave 9+): armoured from the front. Shoot them in the back. Explosions and flames ignore the armour.',
      'Leapers (wave 7+): they crouch, then pounce at you. Dodge sideways.',
      'Screamers (wave 12+): stay back, make nearby zombies faster and call more. Kill them first.',
      'Five mid-bosses on waves 5, 15, 25, 35 and 45, so a boss now arrives every 5 waves: The Gravedigger, Plague Carrier, The Warlord, The Stalker and The Abomination.',
      'New boss attack: a leap that lands on the marked circle. New enemies only appear in Survival, not Base Defence.',
    ] },
    { v: '2.4.0', name: 'Settings, kill feed, damage numbers', notes: [
      'New Settings screen: volume slider, screen shake (full, low, off), damage numbers, kill feed. Sound and Fullscreen moved in here. Saved on your device.',
      'Damage numbers pop up when you hit a zombie (bigger and hotter colour for heavy hits).',
      'Kill feed on the left shows your last few kills.',
    ] },
    { v: '2.3.0', name: 'New look', notes: [
      'All menus redesigned: an abandoned, overgrown military world with worn metal buttons and panels.',
      'Animated backgrounds: checkpoint, ruined street, fortified camp and command room, with fog, dust and swaying plants.',
      'Suggestion box and update notes moved to the bottom right of the title screen.',
    ] },
    { v: '2.2.0', name: 'Sandbox', notes: [
      'New Sandbox mode (singleplayer only): Play > Sandbox. Pick a map and build, then test anything you like.',
      'Spawn any zombie or boss at your cursor (Z), choose amount and level, clear them with K.',
      'All guns unlocked, unlimited coins and ammo, plus god mode, freeze zombies, slow motion, max upgrades and supply drops.',
      'Nothing in Sandbox counts: no score, leaderboard, achievements or kill totals.',
    ] },
    { v: '2.1.0', name: 'Suggestion box', notes: [
      'Suggestion box on the menu: send ideas, vote for other players\' ideas and report bad ones. You need to be logged in.',
    ] },
    { v: '2.0.0', name: 'Bosses', notes: [
      'Boss waves: a boss arrives every 5 waves (mid-bosses on 5, 15, 25, 35, 45 and big bosses on 10, 20, 30, 40 and 50) in Survival (not in Base Defence).',
      '5 bosses with 2 attacks each: The Warden, Brood Mother, The Howler, The Juggernaut and Patient Zero.',
      'Shockwaves show a red warning circle first. Hide behind a building to block them.',
      'New weapon: Minigun. No ammo, but it overheats if you hold the trigger too long.',
      'New weapon: Flamethrower. Sets zombies on fire. Fuel canisters drop from brutes, bloaters and bosses.',
      '7 new achievements.',
      'Version number and these update notes added to the menu.',
    ] },
    { v: '1.9.0', name: 'Windows app', notes: [
      'Windows desktop version of the game with a Quit game button.',
      'Menu is two columns in the desktop app.',
    ] },
    { v: '1.8.0', name: 'Revives, weather and daily runs', notes: [
      'Base Defence difficulties: Easy, Normal, Hard, Nightmare. Hard and Nightmare get night waves, fog, rain and storms.',
      'Revive downed teammates (hold X). Ping (C) and quick-chat (T) in multiplayer.',
      '17 achievements saved to your account.',
      'Daily Challenge with its own daily leaderboard.',
    ] },
    { v: '1.7.0', name: 'Survivors and fixes', notes: [
      'Base Defence tutorial.',
      'Recruit survivors to earn gold or repair your defences. They can be sent away too.',
      'Fixed Survival mode after playing Base Defence, and getting stuck on walls and trees.',
      'Accounts now save to a new database. Old accounts need re-registering.',
    ] },
    { v: '1.6.0', name: 'Base Defence', notes: [
      'New mode: Base Defence. Build walls, turrets, towers and traps around Fort Sentinel.',
      'Menu now has Singleplayer and Multiplayer, each with Survival or Base Defence.',
    ] },
    { v: '1.5.0', name: 'DEAD SECTOR', notes: [
      'Game renamed DEAD SECTOR.',
      'Ammo crates for each weapon, health regeneration, bigger minimap.',
    ] },
    { v: '1.4.0', name: 'Multiplayer', notes: [
      'Online co-op for up to 4 players with lobbies, friends and invites.',
    ] },
    { v: '1.3.0', name: 'Accounts', notes: [
      'Accounts and online leaderboards.',
    ] },
    { v: '1.2.0', name: 'Maps and explosives', notes: [
      '3 maps: Pine Hollow, Ashbury Town and Ground Zero.',
      'Grenades and land mines.',
    ] },
    { v: '1.1.0', name: 'Builds and gore', notes: [
      'Light, Medium and Heavy builds with abilities.',
      'Gore, new guns (revolver, SMG, sniper, rocket launcher) and new zombie types.',
    ] },
    { v: '1.0.0', name: 'Release', notes: [
      'First version: waves of zombies, 3 guns, coins and a shop.',
    ] },
  ];

  function esc(s) { return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  document.addEventListener('DOMContentLoaded', () => {
    const tag = document.getElementById('menu-version');
    ZS.setVersionLabel = () => { if (tag) tag.textContent = 'v' + ZS.VERSION + (ZS.Season && ZS.Season.name() ? '  -  ' + ZS.Season.name().toUpperCase() : ''); };
    ZS.setVersionLabel();
    const box = document.getElementById('notes-list');
    if (box) {
      box.innerHTML = ZS.CHANGELOG.map((e, i) =>
        '<details' + (i === 0 ? ' open' : '') + '><summary>v' + esc(e.v) + ' - ' + esc(e.name) + '</summary><ul>' +
        e.notes.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul></details>').join('');
    }
  });
})();

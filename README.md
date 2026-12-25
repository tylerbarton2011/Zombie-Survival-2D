# DEAD SECTOR

DEAD SECTOR is a top-down, pixel-art zombie survival shooter that runs in any desktop browser. Plain HTML, CSS and JavaScript, no build step and no dependencies.

## Play locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Move |
| Mouse | Aim |
| Left click | Shoot (hold for automatic weapons) |
| R | Reload |
| 1 - 7, mouse wheel | Switch weapon |
| Q / E | Build abilities |
| G | Throw a grenade at the cursor |
| F | Plant a land mine |
| Esc / P | Pause |
| M | Mute |

## Builds

Pick a build before each run (click a card or press L / M / H). Each has traits and two abilities.

| Build | Traits | Q | E |
| --- | --- | --- | --- |
| Light | +20% move speed, 15% faster reloads, -20% max health | Dash | Adrenaline |
| Medium | -20% weapon spread, +25% ammo from pickups, +15% coins | Frag Grenade | Field Stim |
| Heavy | +50% max health, -15% damage taken, +10% damage, -12% move speed | Ground Slam | Iron Skin |

## Online multiplayer

Log in, then use **Multiplayer** on the main menu.

- **Lobbies:** create one (you get a 4 character code) or join with a code. Up to 4 players. The host picks the map; everyone picks their own build. Leaving closes your connection cleanly, and if the host leaves the lobby closes.
- **Friends:** add friends by username (requests are accepted from the Friends panel), see who is online, invite friends into your lobby, or join a friend's lobby directly. Invites pop up on any screen.
- **How it works:** accounts, friends, lobbies and the connection handshake go through the `/api/mp` serverless function (state kept in Vercel Blob). The game itself runs peer-to-peer over WebRTC: the host simulates the world and streams it to the other players 20 times a second, while clients send their input. Teammates share zombies, loot and score; coins and upgrades are per player.
- **Limits:** the host's tab must stay in the foreground. Players behind strict NATs may not be able to connect because the game uses free STUN servers only (no TURN relay).

## v2.38.3 - Story screen

- Story chapter list split into one page (tab) per part; players only see the parts they are allowed to play.

## v2.38.2 - Companion fix

- Part 2 Chapter 3 (admin-only): Mark no longer disappears after the Director scene; he keeps fighting until the Patient Zero cutscenes.

## v2.38.1 - Finale polish

- Part 2 Chapter 3 (admin-only): Mark leaves a growing blood pool; Patient Zero now has a death cutscene.

## v2.38.0 - Dead Sector

- Part 2 Chapter 3 (admin-only, the finale): new `groundzero` map, Patient Zero boss, Director scene, Mark's turn and the closing zoom-out cutscene.

## v2.37.4 - Chapter 2 tuning

- Part 2 Chapter 2 (admin-only): removed Rhea and Tomas (Mark is the only companion); Infected Guards now have 90 base health instead of 170.

## v2.37.3 - Truck cutscene fixes

- Part 2 Chapter 2 (admin-only): the arrival cutscene no longer sends Jake back to the map edge (move targets were read too early, and the drive tweens overlapped the exit). Truck and player now arrive together before Jake steps out; the truck is solid. Leaving the city is now a mission step (get back to the truck) followed by a drive-out with no teleport.

## v2.37.2 - Chapter 2 trim

- Part 2 Chapter 2 (admin-only): removed the final 'Hold the east gap' fight.

## v2.37.1 - Dead Winter cutscenes

- Part 2 Chapter 2 (admin-only): truck arrival, convoy clue, drive-out and breakdown cutscenes; Rhea and Tomas fall during the Warden fight (`SM.killAlly`), Mark continues alone.

## v2.37.0 - Dead Winter

- Part 2 Chapter 2 (admin-only): new maps `overgrown` (ivy-covered ruined city) and `ridge` (Black Ridge facility, `js/ridge.js`), companion allies (Rhea, Tomas, Mark) in `js/storymode.js`, new Infected Guard enemy and Warden Kessler boss, raid and reunion cutscenes.

## v2.36.0 - Farm cutscenes

- Part 2 Chapter 1: intact farm (`farm5`) vs damaged farm (`farm5b`) swapped when the gate breach cutscene plays; short gun-case shotgun cutscene; post-boss farewell (item pickups, graves, farm truck drive-out). Part 2 remains admin-only.

## v2.35.2 - Story cover

- New procedural `story` scene in `js/menubg.js` (dusk over Ashbury) used as the Story card cover and as the menu backdrop on hover; Story card moved to the middle.

## v2.35.1 - Singleplayer & Story

- Story Mode card moved from the main menu into the Singleplayer screen (hidden in the multiplayer mode picker); the menu and its title are renamed Singleplayer & Story. Back from the chapter list returns to it.

## v2.35.0 - Story Mode goes public (Part 1); Part 2, Chapter 1: Bloodline (admin accounts only)

- Story Mode is on the main menu for everyone: single player, Part 1 (chapters 1-3). Part 2 chapters are filtered by `Story.chapterAllowed` and stay admin-only. Starting a chapter is refused while in a co-op lobby.
- Server hardening: co-op/friends ban check, per-name+address login lockout, `run_start` rate limit, optional `AUTH_SECRET` (old tokens keep working).


- New story-only map `farm5` (Sunset Farm, five years later): dead crop fields, a broken fence with barricaded gates, silo, tractor wreck, hay bales, watchtower, graves. Built by `js/farmstead.js`; not in the normal map list or leaderboards.
- Playable Jake (age 13) with his own sprite and portrait. Chapters can set `hero: 'jake'`.
- Chapter flow: the farm is overrun, Jake gets his grandfather's shotgun from the barn, holds the yard, defeats The Harvester (Mr. Hargrove, scythe boss), leaves the farm, travels to Ashbury, finds Mark's pendant and a transfer manifest saying Mark is alive.
- Story engine: a step can carry `map` to switch maps mid-chapter, `give` to hand out a weapon, `item: 'pendant'` for pickups; `ch.no` is the chapter number inside its part.

## v2.34.1 - Chapter 3 cutscenes (admin accounts only)
Chapter 3 now has a cutscene where a dying lab technician hands Mark his notes and the lab door code, and a longer capture scene: after the dart Mark fights the troopers holding him, a sack is pulled over his head, and he is dragged away.

## v2.34.0 - Story Chapter 3: Marked for Death (admin accounts only)
Chapter 3 is playable in Story Mode on admin accounts. Mark follows clues into The Undercity beneath Ashbury Hospital, finds the underground lab connected to PROJECT DEAD SECTOR and a security order marking him, fights through the alarm, and is captured by the troopers behind the project. His fate is left unknown. Adds a lab entrance, black-armoured troopers, and the Director's unknown voice.

## v2.33.0 - Directional blood, Cinder's escort
Blood now sprays the way the shot was travelling, both on hits and on deaths, with long streaks on the ground; the death pool still forms. In Story Mode (admin only) Cinder now arrives with two smaller burn troopers in orange fire suits who squirt short cones of flame, with an orange cone as a warning.

## v2.32.1 - Story Chapter 2 polish (admin accounts only)
No coin drops in Story Mode. Cinder's flamethrower now shows an orange cone as its warning, so it looks different from the red line of his Fuel Rush. Chapter 2 ends with a cutscene of Mark leaving Ashbury.

## v2.32.0 - Story Chapter 2 boss: Cinder (admin accounts only)
Chapter 2 now ends with a boss fight. Cinder is the last trooper of Burn Team 3, an infected soldier with a flamethrower: a cone of flame, a fuel rush that leaves fire behind him, and ground that he sets alight. Sgt. Cole now hands Mark a second classified page, Field Order 7, about the burn teams sent to destroy the evidence. Only visible to admin accounts.

## v2.31.3 - Story Chapter 2 pacing (admin accounts only)

No zombies on the walk to the soldier any more; after the smoke line it goes straight to the soldier scene. Still only visible to admin accounts.

## v2.31.2 - Story pendant fix (admin accounts only)

The dropped pendant is smaller and drawn on the ground layer, under the player and zombies. Still only visible to admin accounts.

## v2.31.1 - Story loadout and zombie counts (admin accounts only)

Story mode weapon bar only shows guns Mark has, numbered in the order he got them. Story zombies now come in fixed numbers and every one must be killed before a step finishes. Still only visible to admin accounts.

## v2.31.0 - Story Chapter 2 (admin accounts only)

Chapter 2, Ashes of Ashbury: the pendant scene, the dying soldier at a wrecked army truck, a found classified document, and a final fight. No boss yet. Still only visible to admin accounts.

## v2.30.5 - Runners are easier to hit

Runner bullet dodging nerfed: only about one in four runners can dodge, they only react 40% of the time and only to bullets that are close, the sidestep is shorter and weaker, the cooldown is 3.2s (was 1.4s) and the speed burst is gone.

## v2.30.4 - Story boss cutscene (admin accounts only)

The Chapter 1 riot police boss now marches into view in a cutscene, and his body stays on the ground when he dies (no explosion or loot). Still only visible to admin accounts.

## v2.30.3 - Story chapter 1 updates (admin accounts only)

Seasonal hats and tints are off in story mode, Chapter 1 retitled, a closet scene explains Mark's pistol and grenades, and Chapter 1 ends with a zombie riot police boss (shield dash and baton slam). Still only visible to admin accounts.

## v2.30.2 - Story in-world cutscenes (admin accounts only)

Chapter 1 now has a scripted scene of Mark leaving his house to meet the first zombie, and one of him returning to find his wife. Zoomed camera, cinema bars, scripted actors. Still only visible to admin accounts.

## v2.30.1 - Story opening cutscene (admin accounts only)

Chapter 1 opens with a title card and a kitchen cutscene with faces for Jake, the wife and Mark, talk beeps, and a revised ending. Still only visible to admin accounts.

## v2.30.0 - Story mode groundwork (admin accounts only)

Story mode engine (dialogue box, chapters with talk / go-to / kill steps, checkpoints, saved progress) and Chapter 1 are in the game, but the menu button only appears for admin accounts. Not shown in the public update notes.

## v2.29.0 - Even smarter zombies
Surround spots, runner bullet-dodging, wary zombies that avoid mines, wire, spikes and grenades, and co-op targeting of badly hurt players. Not applied to bosses or Base Defence.

## v2.28.0 - Map bosses
Each map has 4 unique bosses on waves 10, 20, 30 and 40 (24 in total) with their own zombie models and powers. Ground effects, projectiles, pulls, freezes and darkness are run by the host and shown to co-op players. Sprites are in `js/mapbosses_art.js`, powers in `js/mapbosses.js`.

## v2.27.1 - Security and reliability
Run tickets for Loadout coins and leaderboard scores (per-wave score ceiling and time check), login and admin-key rate limiting, safer simultaneous saves, expiring temporary data, and Update Notes visible on short windows. Login tokens still never expire.

## Features

- Endless, increasingly difficult waves with a boss wave every 5th wave
- Six zombie types: Walker, Runner, Brute, Crawler, Bloater (bursts in a blast of gore) and Spitter (ranged acid)
- Seven weapons: Pistol, Revolver, SMG, Shotgun, Assault Rifle, Sniper Rifle (pierces) and Rocket Launcher (explosive)
- Gore: persistent blood splatter and pools, flying gibs, overkill and explosion dismemberment, acid stains
- Health, ammo, coins, medkits and 7 upgrade tracks, bought in the shop between waves
- Three maps that get harder and more apocalyptic: Pine Hollow (easy forest), Ashbury Town (hard, ruined suburb with wrecks and fires) and Ground Zero (nightmare, burning wasteland with craters and lava cracks). Harder maps have tougher, more numerous zombies and pay more coins and score. High scores are kept per map
- Grenades and land mines found on the floor and in houses: G throws a grenade, F plants a mine that arms after a moment and blows when a zombie steps near
- Enterable houses (roofs fade when you step inside)
- Main menu, build select, pause menu, shop and game over screen, with a saved high score

## Project layout

```
index.html        page and all menu / HUD markup
css/style.css     styling
js/config.js      weapons, zombies, builds, abilities and upgrade balance
js/sprites.js     procedural pixel-art sprites
js/maps.js        the three map definitions and difficulty modifiers
js/world.js       level generation, collision
js/worldgfx.js    ground, roofs and minimap rendering
js/effects.js     gore, blood layer, particles
js/player.js      player, builds, abilities and weapons
js/zombie.js      zombie AI
js/game.js        waves, combat, pickups, shop logic
js/render.js      frame rendering
js/ui.js          menus, HUD and shop
js/audio.js       synthesised sound effects
js/input.js       keyboard and mouse
js/main.js        bootstrap and game loop
```

## Deploy

Static site. `vercel.json` already sets the right options (no framework, no build, serve from the repo root).

## Final-stage additions
- **Renamed DEAD SECTOR**: menu, boot/loading splash, screen headers, page title.
- **Ammo identification**: every weapon has its own crate icon, plus a floating label (PISTOL, REVOLVER, SMG, SHELLS, RIFLE, SNIPER, ROCKETS). Labels are greyed out for guns you don't own.
- **Health regeneration**: starts 6 s after your last hit and restores 1.2% of max HP per second. The HP bar animates, a `+` shows next to the number and green crosses rise from the player. Works in single-player and multiplayer (host-authoritative, synced to clients).
- **Minimap**: 25% larger, zombies drawn as bright outlined squares with a halo (brutes/bloaters bigger and different colours), teammates cyan, you in white/blue.

## Menu and game modes

The main menu has **Singleplayer** and **Multiplayer**. Each opens a mode screen:

- **Survival** – the original DEAD SECTOR (3 maps, builds, shop, leaderboard; online co-op for up to 4).
- **Base Defence** (new) – hold the fortified camp *Fort Sentinel*. During the build phase buy and place walls, gates, electric fences, turrets, soldier towers, floodlights, barbed wire, spikes and mines; upgrade, repair and sell them. Zombies attack the walls and gates, and the match ends if the command building is destroyed. In multiplayer up to 4 players share one base.

Base Defence keys: `B` build menu, `J` survivors, `H` help, `1-9` pick structure, `U` upgrade, `X` repair, `V` sell, `R` rotate gate, `N` armoury, `Enter` start the next wave.

## Storage note

Accounts, leaderboard and lobbies live in Vercel Blob. Multiplayer polling is deliberately slow when you are not on the multiplayer screen, to stay within the free-plan limits. If the Blob quota is exhausted Vercel suspends the store, and login/registration fail until it resets or the plan is upgraded.

## Base Defence: tutorial and survivors

- **Tutorial:** shown the first time you enter Base Defence (saved to your account, or to the device for guests). Skip any time; press `H` or the HELP button to replay it. Solo pauses the world while it is open; multiplayer never pauses.
- **Survivors** (`J`): recruit up to 6, or send one away (60 / 110 / 170 / 240 / 320 / 410 coins) and assign **Gold** (a few coins at generators and crates, diminishing per extra worker, capped per wave) or **Repair** (patches structures between waves, only those above 30% health and never past 85%). Each survivor costs 4 coins of rations from every wave-clear bonus and they shelter at the command building during waves. In multiplayer they are shared, the host simulates them, and job changes are checked so two players cannot assign one survivor at once.

## Difficulties, events, co-op and achievements

- **Base Defence difficulty:** Easy / Normal / Hard / Nightmare (picked before the build screen; the host picks in multiplayer lobbies). **Hard and Nightmare** also roll night waves (darker, tougher zombies), fog waves (zombies are hidden until close or lit) and rain / storm weather (stronger electric fences, lightning can black out floodlights).
- **Revives:** hold `X` next to a downed teammate for 3 seconds.
- **Pings and quick-chat (multiplayer):** `C` pings the map at your cursor, `T` opens the quick-chat list (keys 1-7).
- **Achievements:** main menu > Achievements. Saved to your account (guests: this device; carried over when you log in).
- **Daily Challenge:** Singleplayer > Daily Challenge. Everyone gets the same map and two twists each day (UTC), with a daily leaderboard.


## Windows desktop app

The `desktop/` folder wraps the same game in a desktop window and ships the game files inside the installer. Accounts, leaderboards and multiplayer talk to the live server (`ZS.API_BASE`), so they work the same as on the website. The desktop menu has a **Quit game** button.

- Easiest: on GitHub open **Actions -> Build desktop app (Windows) -> Run workflow**. When it finishes, download the `DEAD-SECTOR-windows` artifact: an installer and a portable `.exe`.
- Locally (needs Node 20+ on Windows): `cd desktop && npm install && npm run dist`; the files appear in `desktop/dist`. `npm start` runs it without packaging.
- F11 toggles fullscreen. The installers are unsigned, so Windows SmartScreen may warn on first run ("More info" -> "Run anyway").

## Bosses, Minigun and Flamethrower (v2.0.0)

- **Bosses** appear on waves 10, 20, 30, 40 and 50 of Survival (not Base Defence): The Warden, Brood Mother, The Howler, The Juggernaut and Patient Zero. Each has two attacks (shockwaves, acid spray, summoned minions, a charge) with a red warning first. Shockwaves are blocked by buildings. Bosses drop health, ammo and fuel and give a large coin reward. Tuning is in `js/config.js` (`ZOMBIES.boss1-5`, `BOSS_WAVES`, `BOSSES`) and the attack logic is in `js/zombie.js` (`bossAI`).
- **Minigun**: no ammo, builds heat and locks briefly when it overheats (keys 1-9 select weapons, it is 8).
- **Flamethrower**: uses fuel, sets zombies on fire. Fuel canisters drop from brutes, bloaters and bosses; the shop sells a refill.
- 7 new achievements (the server list is `ACH_IDS` in `api/lb.js`, the client list is in `js/ach.js`).

## Versions

The version shown on the menu and used for the desktop installer lives in `js/version.js` (`ZS.VERSION`). To release an update, add an entry at the top of `ZS.CHANGELOG` there and bump `VERSION`. The in-game "Update notes" box and the installer version follow automatically.

## Suggestion box (v2.1.0)

The menu has a suggestion box above the update notes. Logged-in players can send ideas (8-240 characters, 3 per day, 20 seconds apart), vote for ideas and report bad ones; an idea reported by 3 players is hidden. Everyone can read the list under "See all ideas". Ideas live in one document (`zs/suggestions.json`) handled by the `sg_*` actions in `api/lb.js`. To read or remove ideas yourself, open that key in your Upstash Redis data browser.

## Sandbox (v2.2.0)
Singleplayer only: Play > Sandbox. No waves, score, leaderboard or achievements. Press Z to spawn the selected zombie or boss at the cursor (amount and level in the panel), K to clear, H to heal, Tab to hide the panel. All guns are unlocked with unlimited coins and ammo; toggles for god mode, freeze zombies and slow motion.

## New look (v2.3.0)
`css/theme.css` restyles every screen (worn metal, muted olive/rust palette) and `js/menubg.js` draws the animated menu backgrounds. The Anton font is bundled in `fonts/` (SIL OFL licence).

## Settings, kill feed, damage numbers (v2.4.0)
`js/settings.js` stores volume, screen shake, damage numbers and kill feed in localStorage (`zs2d_settings`). Online clients show damage numbers from zombie health changes in snapshots.

## New enemies and mid-bosses (v2.5.0)
Riot (front armour), Leaper (pounce) and Screamer (enrages nearby zombies) join Survival waves; Base Defence is unchanged. Mid-bosses `mb1`-`mb5` arrive on waves 5, 15, 25, 35 and 45 (`C.BOSS_WAVES`). Bosses can use the new `leap` attack.

## Special ammo and buffs (v2.6.0)
Incendiary, Armour-Piercing and Explosive rounds (`C.SPECIAL`), bought in the shop and switched with B. Flamethrower: wider and stronger. Minigun: heats up about 25% slower.

## Suggestion box moderation (v2.7.0)
Open `/admin` on the site and enter the key from the `ADMIN_KEY` environment variable (set it in Vercel, 8+ characters, then redeploy). You can mark ideas New / Planned / Done, clear reports, or delete ideas. Players see Planned and Done badges.

## Seasons (v2.8.0)
`js/season.js` picks a look from the date: Winter Dec-Feb, Spring Mar-May, Summer Jun-Aug, Autumn Sep-Nov, plus Halloween (24-31 Oct) and Christmas (20-27 Dec). Cosmetic only. Add `?season=winter` (or spring, summer, autumn, halloween, christmas) to the address to preview one. Seasons follow the calendar of the Northern Hemisphere. Can be turned off in Settings.

## Admin accounts (v2.9.0)
Log in, open Log in / Register (your account page) and enter the secret code in "Admin code". The code is the `ADMIN_KEY` environment variable set in Vercel (8+ characters). Admin accounts can edit/mark/delete ideas in the Suggestion Box, see reported ideas, remove leaderboard scores and post a menu announcement. The server checks admin status on every action. Changing `ADMIN_KEY` in Vercel signs out every admin account. 5 wrong codes lock the account's attempts for 15 minutes. `/admin` still works with the code alone.

## v2.10.0
Map polish (clumpy ground, tufts, pebbles, road wear, softer shadows; texture only, layout unchanged), up to 5 admin announcements with per-item remove, smaller shop buttons, smaller admin button at the bottom of the account page, clearer panel borders.

## v2.11.0
Upgrade limits raised (Vitality 10, Firepower 10, Trigger Finger 8, Quick Hands 7, Fleet Foot 6, Extended Mags 6, Scavenger 4); levels past the old limit give a smaller bonus (`per2`/`soft` in `config.js`). Riot zombies have a full armour sprite and shield sparks.

## v2.11.1
Seasonal zombie hats redrawn (beanie, Santa hat, pumpkin, flower crown, sunglasses, leaf cap) with a "Zombie hats" Settings toggle. Riot zombie reverted to its original look.

## v2.12.0 Traps and turrets
Shop items for normal survival (`js/traps.js`): Barbed Wire, Spike Strip, Fire Barrel, Auto Turret. V places the selected trap, N switches. Host-authoritative in multiplayer (snapshot key `tp`, event `t`, buy kind `trap`).

## v2.13.0 Profiles and leaderboard filters
`profile_get` (public) and `stats_add` (login, capped per call) in `api/lb.js`; `js/profile.js` screen; leaderboard `?build=&period=` filters. Lifetime stats count from games finished after this version.

## v2.14.0 Killcam
`js/killcam.js` records the last 6 seconds near you at 10 frames a second and replays them from the game over screen (`Game.state === 'replay'`). Nothing is sent to the server.

## v2.15.0 Frostbite Yard and weather
New snowy 4th map (`frost`) and cosmetic survival weather (`js/weather.js`: rain, storm, fog; synced to co-op clients). Fixed seasonal overlay not drawing in-game.

## v2.16.0 Admin dashboard
`/admin` has a Dashboard tab (admin key only): accounts, games per day/map and ban/mute list. Banned accounts cannot log in or post scores; muted accounts cannot post ideas. Counters start at release.

## v2.17.0 Two new maps
Sunset Farm (`farm`, easy) and The Undercity (`metro`, nightmare, dark; `Settings.v.dark`). World-locked particles, visible map border (`Game.drawBounds`), weather exclusivity (`ZS.Weather.shown`).

## v2.19.0 Perks
`js/perks.js` (`ZS.Perks`): free pick-1-of-3 after each wave, seeded offers, stored on `p.perks`/`p.perkWave`, synced in the MP `meBlock`; buy kind `'perk'`.

## v2.20.0 Map zombies
`js/variants.js` (`ZS.Variants`): per-map variant applied at spawn, tinted sprite cache, hit/death hooks, synced in the MP zombie row (index 9).

## v2.21.0 Daily goals
`ZS.Daily.goals/check/record/status` in `js/daily.js`; goals picked from the date, saved locally (`zs2d_daily`), shown on the mode screen and game over.

## v2.22.0 Spectate
`Game.specTargets/specTarget/spectateKey`, `#spec` overlay; camera follows the chosen living teammate while you are down in MP.

## v2.23.0 Co-op roles
`js/roles.js` (`ZS.Roles`); role stored per lobby member (`api/mp.js` `role`), set on `Player.role` at match start on host and clients.

## v2.24.0 Admin tools
`ad_find`, `ad_announce_list`; per-day map counts in `zs/meta.json`; announcements take `from`/`until` (YYYY-MM-DD, UTC).

## v2.25.0 UI polish
Compact map select, HUD restyle, `#lowammo` cue, pause Settings/Controls (`UI.setFrom`, `#controls`), grouped settings, game over perks and special zombie rows.

## v2.26.0 Loadout and wave events
`js/loadout.js` (menu button, tabs, `zs2d_loadout`, account `ld_*` actions in `api/lb.js` with server-side prices and score caps), `js/gunart.js` (detailed Loadout-only gun art), 16 Loadout-only guns in `CFG.LD_WEAPONS` (merged into `CFG.WEAPONS`, not in `WEAPON_ORDER`; `player.extra`, key 0). Loadout coins = score/50, half above 20,000. Runs starting with a non-pistol gun skip the leaderboard (client side). `js/waveevents.js`: meteor shower, supply drop, blood moon (solo Survival only). Perks removed (`js/perks.js` is an inert stub). Shop opens on Upgrades.

## v2.26.1 Pixel-art Loadout guns
`js/gunart.js` now renders each gun on a 96x36 pixel grid (flat colours, no outline, shading rows, seams, vents) and scales it up with smoothing off; the smooth renderer is kept as `drawSmooth`.

## v2.26.2 Fixes
`api/lb.js` submit refuses runs with `sw` (start weapon) other than pistol or an account whose `ld.start` is not pistol (map boards only; Daily is unaffected). `js/perks.js` and all perk fields/CSS removed. Multiplayer test notes: drop-after-disconnect needs >10s wait; lobby-closed can take ~6s on a client.

## v2.27.0 Smarter zombies, key remapping, accessibility
`js/zombie.js` `smart()` (look-ahead steering round walls, flankers, neighbour spreading; `ZS.SmartAI=false` turns it off; not used for bosses, special zombies or Base Defence). `js/keys.js`: key presses are translated to the default codes before the game sees them (not in menus, Base Defence or Sandbox). Settings: blur-pause, FPS, reduce flashing, colour-blind HUD, zombie outlines, HUD size. Suggestion Box stays visible on windows under 640px tall (only Update Notes hide).

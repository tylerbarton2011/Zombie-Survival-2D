# Zombie Survival 2D

A top-down, pixel-art zombie survival shooter that runs in any desktop browser. Plain HTML, CSS and JavaScript, no build step and no dependencies.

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
| Esc / P | Pause |
| M | Mute |

## Builds

Pick a build before each run (click a card or press L / M / H). Each has traits and two abilities.

| Build | Traits | Q | E |
| --- | --- | --- | --- |
| Light | +20% move speed, 15% faster reloads, -20% max health | Dash | Adrenaline |
| Medium | -20% weapon spread, +25% ammo from pickups, +15% coins | Frag Grenade | Field Stim |
| Heavy | +50% max health, -15% damage taken, +10% damage, -12% move speed | Ground Slam | Iron Skin |

## Features

- Endless, increasingly difficult waves with a boss wave every 5th wave
- Six zombie types: Walker, Runner, Brute, Crawler, Bloater (bursts in a blast of gore) and Spitter (ranged acid)
- Seven weapons: Pistol, Revolver, SMG, Shotgun, Assault Rifle, Sniper Rifle (pierces) and Rocket Launcher (explosive)
- Gore: persistent blood splatter and pools, flying gibs, overkill and explosion dismemberment, acid stains
- Health, ammo, coins, medkits and 7 upgrade tracks, bought in the shop between waves
- Forest map with trees, roads and enterable houses (roofs fade when you step inside)
- Main menu, build select, pause menu, shop and game over screen, with a saved high score

## Project layout

```
index.html        page and all menu / HUD markup
css/style.css     styling
js/config.js      weapons, zombies, builds, abilities and upgrade balance
js/sprites.js     procedural pixel-art sprites
js/world.js       map layout, collision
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

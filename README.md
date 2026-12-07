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
| Left click | Shoot (hold for the assault rifle) |
| R | Reload |
| 1 / 2 / 3, mouse wheel, Q | Switch weapon |
| Esc / P | Pause |
| M | Mute |

## Features

- Endless, increasingly difficult waves with a boss wave every 5th wave
- Three zombie types: Walker, Runner and Brute
- Pistol, shotgun and assault rifle
- Health, ammo, coins, medkits and 7 upgrade tracks, bought in the shop between waves
- Forest map with trees, roads and enterable houses (roofs fade when you step inside)
- Main menu, pause menu, shop and game over screen, with a saved high score

## Project layout

```
index.html        page and all menu / HUD markup
css/style.css     styling
js/config.js      weapons, zombies and upgrade balance
js/sprites.js     procedural pixel-art sprites
js/world.js       map layout, collision
js/worldgfx.js    ground, roofs and minimap rendering
js/player.js      player and weapons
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

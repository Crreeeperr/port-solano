# Port Solano

A first-person crime game that runs in the browser (three.js). Story mode, hostage rescue with a run timer, and a sandbox with six maps.

## Corrective Colony No. 9

The `siberia` map is one large prison block inside a fence with a watch tower on every corner. Inside: a two-storey cell hall (sixteen two-man cells with bunks, toilet and shelf on the ground floor, an upper tier of cells along steel galleries reached by two staircases, skylights overhead), a lunch room and kitchen, a library, an infirmary, a laundry, a workshop with a tool cage, a ready room, the commandant's office, the hole, and an armory. Outside: a courtyard with a basketball court, a workout area and open ground.

The place runs on a clock: reveille, count, lunch room, work details, free time, evening count at the cell doors, lights out, when the cell doors slide shut. The armory and the back door only open to a guard's keycard: guards hold theirs to the reader every time, and a guard who dies drops his card, which you can pick up and use (once you carry one, no more are dropped). The armory keeps its guns hung on the wall.

A guard only turns his rifle on you if he watched you kill, was shot at, or ran out of patience with the weapon in your hands. Kill one unseen with empty hands and nobody shoots; but when another guard walks into sight of the body the alarm goes, every inmate is sent back to his cell, the body is carried off, and only then is the lockdown lifted.

All thirty inmates and twenty guards are individuals. Inmates are one of eleven sorts (elder, engineer, hothead, coward, gambler, athlete, scholar, snitch, joker, loner, bully) and guards one of eight (veteran, rookie, sadist, by the book, lazy, corrupt, kind, drunk), and each sort spends free time differently and answers the same situation differently: a fight, a slacker, a scolding, gunfire, an armed stranger. Now and then somebody walks up to you with something to say and you choose the answer; they remember it. Look at anyone to read who they are and what they are thinking. In the story mission *Permafrost* your cellmate Kostya is your partner in the escape.

Fifteen firearms, including a Glock 18, S&W Model 500, HK 91, Barrett M99, a stun gun and an RPG-7, plus frag grenades. Guns with a selector switch between full auto, burst and single fire. Every weapon has its own inspect animation (the revolver swings its cylinder out and spins it, the rifles get their actions checked). A dropped gun (G) is thrown, bounces and comes to rest on the floor. The Glock 18 carries its 33-round magazine. In the sandbox the guns are laid out on a table: look at one and press E.

**1v1 online**: from the main menu, pick an arena (six small purpose-built maps, one in the style of each main map, mirrored so neither side has an edge, with cover throughout and no line of sight between the two spawns), host to get a five-letter code, and have your opponent join with it. First to five rounds. The two browsers connect directly through PeerJS (loaded from unpkg.com when you open a match).

**Search and destroy** (in the same 1v1 online panel, set Mode to Search & destroy): one side attacks and carries the bomb, the other defends. Hold E for three seconds on site A or B to plant; the bomb goes off after 35 seconds unless the defender holds E next to it for five seconds. Rounds last 1:45, a kill ends the round unless the bomb is already down (then the defender still has to defuse), sides swap every two rounds, and it is first to five. Whoever is out waits in a glass box above the middle. It is played on **Stockpile**, a port of the layout of the Pavlov VR map *Stockpile* by FlatTarmac (mod.io 3094680), used with the creator's permission. The level data was read out of the mod. When the `stockpile/` folder (map.json, map.bin and tex/, about 11 MB) is next to the game, the map is drawn from the mod's own meshes, UVs and base-colour textures, placed exactly as in the original (163 models, 3,186 placements). The map is drawn in blocks so that what is off screen is skipped, and the heavy models (sack piles, pallets, trailers and so on) switch to lighter versions of themselves past about 24 m and again past 52 m. Those files load in the background; until they are in, or if the folder is missing, the map is drawn from `ps-stockpile.js`, a stand-in made of plain boxes and cylinders of the same sizes. Paint and glass colours (the yellow, blue and green walls, doors, pipes, barrels, window glass) are the values stored in the mod's material files, and the yard, platforms and catwalk use the asphalt, concrete and metal-grid materials the mod assigns them. Also taken from the level file: the terrain around the yard (from its heightmap), the map's invisible blocking walls and the steam on the two chimneys. Not carried over: the map's 127 lamps as light sources (the game lights the map itself), its ambient sounds, and four small leftover brush surfaces. Still approximate either way: collision is boxes fitted to the real model geometry on a 20 cm grid (about 36,500 of them, stored in `ps-stockpile.js`), so it follows the models closely but not triangle for triangle, the ground is one flat floor, the map's own lamps and normal maps are not used, and the lighting is the game's. Platforms about a metre high are climbed by jumping; there are no ladders. Stockpile can also be picked as an ordinary duel arena. It is in the sandbox map list too (**stockpile**) for free roam.

**Achievements**: twenty-three of them, listed under Achievements on the main menu. Eight secrets are hidden across the maps; the main menu keeps count.

Voices are the browser's built-in speech voices: every character gets their own fixed combination of voice, pitch and pace. No real person's voice is used or imitated. Mack is you: his lines are never given to a bystander.

Everybody finds their way with A* pathfinding over a fine grid, so people go through doorways and around walls rather than into them. On the basketball court the green window on the shot meter narrows the further you stand from the hoop.

## Play

- Online: open the GitHub Pages address of this repository.
- On your own PC: double-click `Play Port Solano.bat`, or serve the folder (`python -m http.server 8765`) and open `http://localhost:8765/`.

## Controls (all rebindable in Settings › Keybinds)

| Key | Action |
| --- | --- |
| W A S D | move / drive (S reverses the plane on the ground) |
| Mouse, L-click, R-click | look, fire, aim |
| Q / E while aiming | lean left / right (Settings › Controls can make it a toggle) |
| Y | fire mode (auto / burst / single) |
| U or middle mouse | throw a frag grenade |
| I | inspect weapon |
| T | punch, or gun-butt with a weapon out |
| Space / Ctrl | jump (hold to bunny hop), swim up / crouch, dive (Settings can make crouch a toggle) |
| E | interact; on the map, set a waypoint where the cursor is |
| F | enter / exit vehicle |
| M | map |
| C | customize gun |
| V | flashlight (useful at night) |

## Movement maps

Two timed courses of our own sit with the sandbox maps:

- **surf** (Skyline Drop): four stages high over the sea, each starting from a pad that is also a checkpoint. Stages one and two are wide ramps. Stage three is tech: short narrow ramps set left and right of the line, so every one is a transfer. Stage four is a run-up, a three-quarter spiral ridden on its inside face, a long thin ramp and a big drop onto the last one. The physics follow Source: nothing holds you on a ramp, you stay on by holding the strafe key that points into it and steer with the mouse. Each ramp is a solid wedge, so getting close to the ridge no longer throws you over it.
- **bhop** (Back Alley Run): four legs of blocks down a brick alley, each leg with wider gaps than the last, with a signed finish platform at the end. Hold jump to keep your speed, strafe in the air to gain more.

Both runs are timed from leaving the first pad. The finish only counts if you touched every checkpoint on the way, so it cannot be reached by dropping from the start. The pause menu on these maps has Restart run, Last checkpoint and Leaderboard. Reaching the last platform ends the level and opens a leaderboard for that map (shared online board, fastest first), with Run again and Main menu. The boards are also under **Surf / bhop times** in the map menu.

Both have checkpoints, put you back at the last one when you fall, keep your best time in the browser, and restart on Backspace.

## Newer things

- Hands work the gun: reloads and inspections seat magazines, rack slides and charging handles, feed shells, rockets and revolver rounds by hand.
- The RPG throws you without hurting you (rocket jumping). Sniper rounds pass through people, so one shot can drop several. Birds can be shot down.
- NPCs plan routes around every piece of scenery, not only walls. A decapitated NPC is dead.
- The house is destructible and its roof is solid; map edges are real fences rather than invisible walls.
- 1v1 online tries several routes and relays, retries on its own, and says what went wrong if it cannot connect.

## Radio

SLNO 99.1 plays your own music. Put audio files in the `music` folder (see `music/README.txt`). Song files are deliberately not part of this repository.

## Leaderboard

Hostage-rescue times (to the millisecond) go to one shared world board, kept in a free public text store (textdb.dev), and are also saved in your browser. Each name holds one spot per map: only your best time is kept. The board is open, so treat it as a friendly scoreboard rather than a tamper-proof one. Set your name in the Leaderboard panel; changing it carries your times over to the new name.

## Sounds

Gunshots, footsteps, impacts, rain, the fountain, birdsong and more are real recordings under CC0, public-domain or CC BY-SA licences. Sources and attribution are in `sounds/CREDITS.txt`.

Play it here: https://crreeeperr.github.io/port-solano/Port%20Solano%202.html

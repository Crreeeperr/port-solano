# Port Solano

A first-person crime game that runs in the browser (three.js). Story mode, hostage rescue with a run timer, and a sandbox with six maps.

## Corrective Colony No. 9

The `siberia` map is one large prison block inside a fence with a watch tower on every corner. Inside: a cell hall with sixteen two-man cells (bunks, toilet, shelf), a lunch room and kitchen, a library, an infirmary, a laundry, a workshop with a tool cage, a ready room, the commandant's office, the hole, and an armory. Outside: a courtyard with a basketball court, a workout area and open ground.

The place runs on a clock: reveille, count, lunch room, work details, free time, evening count at the cell doors, lights out, when the cell doors slide shut. The armory and the back door only open to a guard's keycard: guards hold theirs to the reader every time, and a guard who dies drops his card, which you can pick up and use.

All thirty inmates and twenty guards are individuals. Inmates are one of eleven sorts (elder, engineer, hothead, coward, gambler, athlete, scholar, snitch, joker, loner, bully) and guards one of eight (veteran, rookie, sadist, by the book, lazy, corrupt, kind, drunk), and each sort spends free time differently and answers the same situation differently: a fight, a slacker, a scolding, gunfire, an armed stranger. Now and then somebody walks up to you with something to say and you choose the answer; they remember it. Look at anyone to read who they are and what they are thinking. In the story mission *Permafrost* your cellmate Kostya is your partner in the escape.

Fifteen firearms, including a Glock 18, S&W Model 500, HK 91, Barrett M99, a stun gun and an RPG-7, plus frag grenades. Guns with a selector switch between full auto, burst and single fire. Every weapon can be inspected (the revolver swings its cylinder out and spins it). In the sandbox the guns are laid out on a table: look at one and press E.

**1v1 online**: from the main menu, pick an arena (a walled-off corner of any map), host to get a five-letter code, and have your opponent join with it. First to five rounds. The two browsers connect directly through PeerJS (loaded from unpkg.com when you open a match).

**Achievements**: twenty-three of them, listed under Achievements on the main menu. Eight secrets are hidden across the maps; the main menu keeps count.

Voices are the browser's built-in speech voices: every character gets their own fixed combination of voice, pitch and pace. No real person's voice is used or imitated.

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
| Space / Ctrl | jump (hold to bunny hop), swim up / crouch, dive |
| E | interact; on the map, set a waypoint where the cursor is |
| F | enter / exit vehicle |
| M | map |
| C | customize gun |
| V | flashlight (useful at night) |

## Radio

SLNO 99.1 plays your own music. Put audio files in the `music` folder (see `music/README.txt`). Song files are deliberately not part of this repository.

## Leaderboard

Hostage-rescue times (to the millisecond) go to one shared world board, kept in a free public text store (textdb.dev), and are also saved in your browser. Each name holds one spot per map: only your best time is kept. The board is open, so treat it as a friendly scoreboard rather than a tamper-proof one. To run your own, host any small endpoint that accepts `POST {map,name,t}` and answers `GET ?map=` with a JSON list, and paste its address in the Leaderboard panel.

## Sounds

Gunshots, footsteps, impacts, rain, the fountain, birdsong and more are real recordings under CC0, public-domain or CC BY-SA licences. Sources and attribution are in `sounds/CREDITS.txt`.

Play it here: https://crreeeperr.github.io/port-solano/Port%20Solano%202.html

# Port Solano

A first-person crime game that runs in the browser (three.js). Story mode, hostage rescue with a run timer, and a sandbox with six maps.

## Corrective Colony No. 9

The `siberia` map is a prison camp that runs on a clock: morning count, mess hall, work details, free time, evening count, lights out. All thirty inmates and twenty guards have a name, a temperament, a job or post, and a memory. Inmates slack off when no guard can see them, hold grudges against guards who shove them, and only start a fight when the guard is alone (unless their temper is past caring). Guards walk their posts, take stove breaks when someone can cover them, scold slackers, back each other up, stun and march troublemakers to the hole, and look busy when the Colonel inspects. Look at anyone to read who they are and what they are thinking. The story mission *Permafrost* takes place here.

Eleven firearms, including a stun gun and an RPG-7. Eight secrets are hidden across the maps; the main menu keeps count.

## Play

- Online: open the GitHub Pages address of this repository.
- On your own PC: double-click `Play Port Solano.bat`, or serve the folder (`python -m http.server 8765`) and open `http://localhost:8765/`.

## Controls (all rebindable in Settings › Keybinds)

| Key | Action |
| --- | --- |
| W A S D | move / drive (S reverses the plane on the ground) |
| Mouse, L-click, R-click | look, fire, aim |
| Q / E while aiming | lean left / right |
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

Hostage-rescue times (to the millisecond) go to one shared world board, kept in a free public text store (textdb.dev), and are also saved in your browser. The board is open, so treat it as a friendly scoreboard rather than a tamper-proof one. To run your own, host any small endpoint that accepts `POST {map,name,t}` and answers `GET ?map=` with a JSON list, and paste its address in the Leaderboard panel.

## Sounds

Gunshots, footsteps, impacts, rain, the fountain, birdsong and more are real recordings under CC0, public-domain or CC BY-SA licences. Sources and attribution are in `sounds/CREDITS.txt`.

Play it here: https://crreeeperr.github.io/port-solano/Port%20Solano%202.html

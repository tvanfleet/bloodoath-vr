# Bloodoath: Drop Assault

An original WebXR berserker shooter. A furnace burns where your heart was, and it turns on you when you stop killing.

- **Meta Quest:** https://tvanfleet.github.io/bloodoath-vr/ (Quest Browser, Enter VR)
- **XREAL AURA:** https://tvanfleet.github.io/bloodoath-vr/aura.html (Chrome on the glasses, Enter XR)
- Both also play on a computer (keyboard and mouse, or gamepad) and on a phone (touch).

Four levels: the Bone Fortress (pylons, gate, the Castellan), the Dead City (field guns, barricade, a general directing from the hatch of his tank) the Red Cathedral (kill 50 special units: each spawn has a 30% chance to be one, with double health and a red glow), and the Lava Bridge (fight across a ravine and destroy the altar on the far side, which keeps making its own special units: purple glow, teal outline, double health, harder hitting). Crossing the bridge breaks the ward that protects the altar, and you restart from the halfway tower or the far cliff once you reach them. War dogs roam in packs.

The dev room (pick it under "Start at") is a safe practice space: a wall-sized mirror, moving and standing targets, two melee dummies, a damage and accuracy board, and a red button that takes you back to the menu.

Two fighters: the Berserker (axe, hand cannon, a furnace heart that must be fed) and the Ironclad (a spinning single-barrel rotary gun that takes both hands: in VR, hold the off-hand grip to take the top handle, a steel gauntlet, and armor instead of a furnace: hits strip it before his health, and the lower it is the slower he moves).

Quest: left stick move, right stick turn, right trigger fire, left trigger rev the axe, swing your arm to cut. A dash, B berserk, X eruption, Y reload.

Files: `city.js` (level 2 and the tank), `cathedral.js` (level 3), `ravine.js` (level 4), `devroom.js` (dev room), `foes2.js` (dogs, general), `gait.js` (walk and run cycle), `hero.js` (your own body), `cast.js` (their models), `game.js` (rules, input, HUD), `skull.js` and `soldier.js` (sculpted models, several detail levels), `art.js` (textures, weapons, enemies, sky), `world.js` (level), `audio.js` (sound and music). All art and the music are generated in code. Sound effects (`sounds.js`) are layered from public domain recordings, see `CREDITS.md`. Uses three.js 0.160.

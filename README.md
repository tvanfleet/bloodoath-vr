# Bloodoath: Drop Assault

An original WebXR berserker shooter. A furnace burns where your heart was, and it turns on you when you stop killing.

- **Meta Quest:** https://tvanfleet.github.io/bloodoath-vr/ (Quest Browser, Enter VR)
- **XREAL AURA:** https://tvanfleet.github.io/bloodoath-vr/aura.html (Chrome on the glasses, Enter XR)
- Both also play on a computer (keyboard and mouse, or gamepad) and on a phone (touch).

Five levels: the Bone Fortress (pylons, gate, the Castellan), the Sump (a shaft with three floors: break three pumps on the way down, then kill the Sump King), the Dead City (field guns, barricade, a general directing from the hatch of his tank), the Red Cathedral (kill 50 special units: each spawn has a 30% chance to be one, with double health and a red glow), and the Lava Bridge (fight across a ravine and destroy the altar on the far side, which keeps making its own special units: purple glow, teal outline, double health, harder hitting). Crossing the bridge breaks the ward that protects the altar, and you restart from the halfway tower or the far cliff once you reach them. War dogs roam in packs.

The Sump is the vertical level. Jump or dash through any gap in the railings and the axe lands first: a drop strike. Two cargo lifts run between the floors. Enemies jump down on you from above, and a hard enough hit throws them off. Acid burns and slows you and dissolves soldiers. Steam pipes burst on their own or when shot; the cloud blocks sight both ways. The Berserker's cannon is loaded with scatter shells here. Sump Brutes have no gun: they charge, jump between floors and swing a spiked club that throws you. Bait a charge into a wall and the brute is stunned and takes double damage.

The dev room (pick it under "Start at") is a safe practice space: a wall-sized mirror, moving and standing targets, two melee dummies, a damage and accuracy board, and a red button that takes you back to the menu.

**Co-op for two**, on any mix of Quest, AURA, phone and computer. One player hosts and gets a five character code, the other joins with it or with the shared link. You meet in the lobby (the mirror room), swap fighters, pick the mission and start when both are ready. Joining after the start works too. The host's device runs the enemies. The two devices talk directly over WebRTC, and the public PeerJS server only introduces them, so nothing needs hosting beyond these files. Some strict networks block direct connections; being on the same Wi-Fi is the surest way.

Two fighters: the Berserker (axe, hand cannon, a furnace heart that must be fed) and the Ironclad (a spinning single-barrel rotary gun that takes both hands: in VR, hold the off-hand grip to take the top handle, a steel gauntlet, and armor instead of a furnace: hits strip it before his health, and the lower it is the slower he moves).

Quest: left stick move, right stick turn, right trigger fire, left trigger rev the axe, swing your arm to cut. A dash, B berserk, X eruption, Y reload.

Files: `sump.js` (the Sump: floors, lifts, pathfinding between floors, baked lamp light), `brute.js` and `brutes.js` (the Sump Brute and his sculpted model), `city.js` (Dead City and the tank), `cathedral.js`, `ravine.js` (Lava Bridge), `post.js` (contact shadows, bloom and sharpening for High graphics on a flat screen), `devroom.js` (dev room), `foes2.js` (dogs, general), `gait.js` (walk and run cycle), `hero.js` (your own body), `cast.js` (their models), `game.js` (rules, input, HUD, co-op rules), `net.js` (co-op connection and your partner's body), `peerjs.min.js` (PeerJS), `skull.js` and `soldier.js` (sculpted models, several detail levels), `art.js` (textures, weapons, enemies, sky), `world.js` (level), `audio.js` (sound and music). Models and music are generated in code. Stone, brick, concrete, metal, mud, tile and wood surfaces (`tx_*.jpg`) are built from CC0 photo scans. Sound effects (`sounds.js`) are layered from public domain recordings, see `CREDITS.md`. Uses three.js 0.160.

## Spectators

Up to four people can watch a game live, on any device, solo or co-op. The player presses **Host a game** and shares the watch link or the code. Viewers open the link, or type the code and press **Watch**.

- The camera follows the player. Drag or use the arrow keys to circle them anywhere on a dome, up to straight overhead. Pinch, scroll or press Q / E to zoom.
- C switches between following the player's turns and holding an angle. N switches players in co-op.
- In a headset, the right stick circles in steps and rises, and the left stick zooms.
- In the game, each viewer is a floating skull with telescope eyes that slide out as they zoom in.

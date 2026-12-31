# Football 90 (F90)

A mobile-first, original 3D football game built with Three.js, JavaScript and WebGL. No server, external assets, accounts, paid APIs or subscriptions are required for the game itself.

## Run
```sh
npm install
npm test
npm run dev
```
Production: `npm run build` creates a self-contained static `dist/` directory. Deploy with Vercel (Hobby) or any static HTTPS host.

## Features in v0.1
- 11v11 match simulation with ball momentum, passing, shooting, interception, sprinting, tackling, player switching and goalkeeper AI.
- Procedural 3D stadium, turf, goals, floodlights, crowd, different kit colors, body sizes, skin tones and hairstyles; articulated running and kicking animations.
- 50 national sides and 20 fictional club-inspired sides; four formations, difficulty and match duration selection.
- Quick match, three-round championship, beginner practice match, settings and local competitive multiplayer.
- Mobile multitouch joystick/buttons, keyboard controls, scoreboard, radar, pause, match result and last-result storage.
- Adaptive pixel resolution, projected Canvas compatibility renderer (if WebGL2 is unavailable), and PWA installation/offline cache. iOS may require manually rotating the phone. Load once over HTTPS before going offline.

## Controls
WASD or arrows to move, J to pass, K to shoot, L to switch, Shift to sprint. On touch, use the left joystick and right action buttons. Pass/shoot buttons attempt a tackle when an opponent owns the ball and you are close.

## LAN multiplayer (experimental)
Both devices should load/install the game and join the same Wi-Fi/hotspot. Host selects Host and copies the offer to the guest. Guest selects Join, pastes offer, accepts, then sends its answer to host. Host pastes the answer and accepts. WebRTC data channels use no STUN/TURN or signaling server. The host simulates the game and sends snapshots; guests send inputs. Network isolation or browser ICE behavior can prevent connection. No external relay is provided. Codes contain WebRTC connection metadata; share only with the other player.

## Art and licensing
All game art is original procedural geometry, generated textures and original UI; no official club badges, likenesses, sponsor logos, or assets from commercial football games. National names and original color-inspired kits are not endorsements. Three.js is MIT licensed. No third-party music assets.

## Current limitations
This is a playable first release, not a AAA simulation. Player meshes use procedural articulation rather than imported motion-captured skeletons; visual fidelity and goalkeeper animations are simplified. Touchline/goal-line rebounds stand in for full restart/set-piece rules; offsides, fouls, penalties, replays, substitutions, weather, full team rosters and all national associations are future features. Training is a beginner practice match, not a full drill mode. The intro is a rendered stadium/wordmark sequence rather than a cinematic tunnel cutscene. Local multiplayer, service worker installation on iOS and 60 FPS targets require real-device testing. The AI uses steering and formation logic, not machine learning. Full tournaments currently use a linear three-round knockout. No online matchmaking/co-op.

## Finishing Lab
Open `/lab/` for the independent 3D striker-versus-goalkeeper prototype. It does not replace or modify the existing 11v11 simulation. The lab uses a CC0 53-bone skinned human model, baked skeletal animations, a tracking camera, independent ball physics, collision-based goalkeeper deflections, solid goalposts and crossbar, and touch/keyboard controls. Hold Shoot, drag to aim, release. On desktop use WASD/arrow keys, Space to charge/release, Q/E to aim, Shift to sprint, R to restart, C to switch camera. The lab deliberately requires WebGL2 rather than showing a misleading 2D fallback.

Asset attribution and license are recorded in `public/lab/ASSET-LICENSE.txt`. The current animations are procedural, not motion capture. The collision bodies are approximated capsules/spheres linked to the animated bones; the lab is not a full football rules simulation.

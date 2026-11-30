# Tiltroom

**English** | [简体中文](./README.zh.md)

Chinese name: **倾室**. A standalone (watch-only) tilt puzzle for Apple Watch. The core interaction is **Gravity Shutter**: tilt your wrist to aim gravity, then trigger the shutter so everything on the board slides that way.

## Scope and v1 boundaries

- **Platform**: A native standalone watchOS app. There is no iOS companion app.
- **Core play**: Discrete 4-way grid sliding. The prototype's six elements (marble, wall, key, door, hole, crate) and about 30 levels carry over. Progress stays on the watch (clears and best move counts).
- **Controls**: Wrist-tilt aiming plus a shutter trigger is the primary control. Swiping on the watch face remains a fallback.
- **v1 goal**: A TestFlight build that is fully playable on a physical Apple Watch. App Store release, new mechanisms, cloud sync, leaderboards, and watch-face complications wait for later versions.
- **Domain terms**: See [GLOSSARY.md](./GLOSSARY.md).

## Interactive prototype

Open [prototypes/gravity-shutter.html](./prototypes/gravity-shutter.html) in a browser to play the current 30-level web prototype. Use the compass at the bottom of the page, or the arrow keys, to simulate a wrist tilt. Click the watch face, or release the pointer, to trigger the slide.

> The web prototype still contains an early free-angle sliding experiment. The watch-only v1 uses **discrete 4-way grid sliding**.

## Build, release, and TestFlight

This repo signs, archives, uploads to TestFlight, and tags releases on a **GitHub Actions macOS runner**. You do not need a Mac or Xcode locally.

| Item          | Value                                                     |
| ------------- | --------------------------------------------------------- |
| Bundle ID     | `cc.yuler.tiltroom`                                       |
| ASC App ID    | `6839532584`                                              |
| Internal Test | `Internal` (no Beta App Review; installs once processed)  |
| External Link | https://testflight.apple.com/join/tFEsQYTf                |

- **CI** ([.github/workflows/ci.yml](./.github/workflows/ci.yml)): Pull requests and pushes to `main` classify the diff first. Script tests, the web build, and the watchOS build run only when their files changed. A docs-only change stops after that check.
- **Release and TestFlight** ([.github/workflows/release.yml](./.github/workflows/release.yml) + [.github/workflows/watch-release.yml](./.github/workflows/watch-release.yml)): After `watch/` or the release scripts land on `main` and CI passes, the workflow bumps SemVer, signs with manual distribution on a macOS runner, exports an `.ipa`, and uploads it with `asc builds upload`. On success it creates the `v*` tag and the GitHub Release in one step.
- **Environment check**: Run `./scripts/setup-testflight.sh check` to verify local `asc`, `gh`, and `.env` (see [.env.example](./.env.example)).

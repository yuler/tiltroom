# TODO

Scope: Watch-only (`watch/Tiltroom`) improvements toward App Store v1 release (free, EN + ZH-Hans). Web demo (`web/`) stays unchanged for this milestone.

## 1. Apple Watch Top-Bar Layout

- [x] **Move header into top-left clock row**: Use watchOS 10+ top safe-area / navigation bar leading placement (`NavigationStack` + `.topBarLeading` or top-aligned overlay) to place a single compact capsule (`<id> <level name> · <moves>/<par>`) next to the system clock, and remove the standalone `headerBar` row so the board gets maximum vertical space.
- [x] **Small-face truncation & collision guard**: On 40/41mm watches, keep level ID and `moves/par` at high layout priority while gracefully truncating long level names so the capsule never overlaps the Focus icon or system clock.

## 2. Gravity Controls (Hold-to-Fill Confirmation)

- [x] **Auto-charge on locked direction**: When wrist tilt locks a direction, automatically charge a confirmation timer (~0.65s default) and trigger the slide when full, enabling one-handed motion-only play.
- [x] **Coexist with manual shutter & prevent double-slides**: Keep tap, Double Tap (`handGestureShortcut`), and board swipe working to fire early during charge; after any auto-triggered slide, require returning the wrist to neutral before arming the next charge.
- [x] **Dual visual & haptic charge feedback**: Show charge progress simultaneously on the active board-edge glow bar (`BoardCanvasView`) and inside the bottom primary shutter capsule (`GameView`), with distinct haptic feedback on lock and full-charge trigger.

## 3. Watch Settings Screen & Audio

- [x] **Entry point in Level Picker**: Replace the top-bar `引导` / `归零` buttons in `LevelPickerView` with `归零` + a gear icon that opens Settings, keeping the main game screen uncluttered.
- [x] **watchOS sound effects**: Add lightweight watchOS sound playback (mirroring the cue set in `web/src/game/sfx.ts`: aim, slide, blocked, key, fall, win, undo) alongside existing `Haptics`.
- [x] **Settings UI & persistence**: Persist preferences (in `ProgressStore` or a dedicated `SettingsStore`) with:
  - Sound effects toggle
  - Haptics toggle
  - Gravity hold-to-fill toggle + charge speed preset (Fast / Standard / Slow)
  - Replay onboarding guide action
  - Reset all progress action (with confirmation)

## 4. App Store v1 Submission (Free, EN + ZH-Hans)

- [x] **Competitor & mechanics research**: Completed in [docs/game-design-research.md](docs/game-design-research.md).
- [x] **Localization (EN + ZH-Hans)**: Extract hardcoded Chinese UI strings in `watch/Tiltroom/` (views, banners, level names/chapters, `NSMotionUsageDescription`) into `Localizable.xcstrings` with English and Simplified Chinese copy.
- [x] **Privacy manifest & compliance**: Add `PrivacyInfo.xcprivacy` declaring `NSPrivacyAccessedAPICategoryUserDefaults` (`CA92.1`) for `ProgressStore` / settings, verify `WKWatchOnly` and `ITSAppUsesNonExemptEncryption`, and confirm live links to `privacy`, `terms`, and `support` pages.
- [ ] **App Store metadata & screenshots**: Metadata copy is ready in [docs/app-store-metadata.md](docs/app-store-metadata.md); remaining manual steps: capture watchOS screenshots (41mm / 45mm / 49mm) in Xcode Simulator and submit the TestFlight / App Review build in App Store Connect.

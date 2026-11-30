# App Store Connect Metadata (v1.0)

Ready-to-paste metadata for submitting **Tiltroom** (Watch-only, Free, EN + ZH-Hans) to App Store Connect.

## App Information

| Field             | Value                                  |
| ----------------- | -------------------------------------- |
| Bundle ID         | `cc.yuler.tiltroom`                    |
| Watch Bundle ID   | `cc.yuler.tiltroom.watchkitapp`        |
| ASC App ID        | `6839532584`                           |
| Platform          | watchOS 10.0+ (Watch-only)             |
| Primary Category  | Games -> Puzzle                        |
| Age Rating        | 4+                                     |
| Price             | Free (No In-App Purchases, No Ads)     |
| Privacy Nutrition | Data Not Collected                     |
| Support URL       | `https://tiltroom.yuler.dev/support/`  |
| Marketing URL     | `https://tiltroom.yuler.dev`           |
| Privacy Policy    | `https://tiltroom.yuler.dev/privacy/`  |
| Terms of Use      | `https://tiltroom.yuler.dev/terms/`    |
| Support Email     | `is.yuler@gmail.com`                   |

---

## English (`en-US`)

### Name (<= 30 chars)

```text
Tiltroom
```

### Subtitle (<= 30 chars)

```text
Wrist-Tilt Gravity Puzzle
```

### Promotional Text (<= 170 chars)

```text
Tilt your wrist to aim gravity, then hold or tap to drop. 100 handcrafted puzzles built exclusively for Apple Watch—play one-handed, offline, with zero ads.
```

### Keywords (<= 100 chars)

```text
puzzle,gravity,tilt,marble,watch game,apple watch,maze,brain,logic,sliding,offline,one hand
```

### Description

```text
Tiltroom is a minimalist gravity puzzle built exclusively for Apple Watch.

Tilt your wrist to aim a direction, then hold to auto-charge or tap the screen to trigger the Gravity Shutter. The marble and wooden crates slide until they hit a wall—grab the key, unlock the door, and avoid open holes.

FEATURES
• Built for Apple Watch: Watch-only app designed for quick one-handed play, with full swipe support and Double Tap gesture compatibility.
• Gravity Shutter Controls: Tilt to aim with live edge-glow feedback, hold to auto-charge (with Fast / Standard / Slow presets), or tap early to drop.
• 100 Handcrafted Levels: Five chapters—Basics, Next Step, Clever, Tricky, and Master—each with an optimal Par move count to chase.
• Crisp Feedback: Lightweight synthesized sound effects and Taptic Engine haptics, individually toggleable in Settings.
• Private & Offline: 100% free with no ads, no accounts, no tracking, and no data collection. All progress stays on your watch.
```

### What's New (Release Notes)

```text
Welcome to Tiltroom v1.0!
• 100 handcrafted gravity puzzles across 5 chapters
• One-handed wrist-tilt aiming with optional auto-charge and swipe controls
• Sound effects, haptic feedback, and full English & Simplified Chinese support
```

---

## Simplified Chinese (`zh-Hans`)

### 名称 (<= 30 字符)

```text
Tiltroom
```

### 副标题 (<= 30 字符)

```text
腕上重力快门解谜
```

### 宣传文本 (<= 170 字符)

```text
倾腕瞄准重力方向，蓄力或轻点表盘落定。专为 Apple Watch 打造的 100 关极简解谜，单手随时畅玩，零广告离线运行。
```

### 关键词 (<= 100 字符)

```text
解谜,益智,重力,倾斜,手表游戏,Apple Watch,迷宫,弹珠,单手,离线,推箱子,烧脑
```

### 描述

```text
Tiltroom 是一款专为 Apple Watch 打造的极简重力解谜游戏。

轻侧手腕瞄准重力方向，保持蓄力自动触发，或轻点表盘按下「重力快门」。弹珠与木箱会沿当前方向一滑到底——拾取钥匙打开出口，善用木箱填补黑洞，在最少步数内过关。

核心特色
• 专为手表设计：独立 Watch-only 应用，针对小屏与单手操作优化，支持双指互点手势与表盘滑动。
• 重力快门操控：侧腕实时锁定方向并点亮边缘光条，支持重力蓄力自动滑落（快 / 标准 / 慢三档），也可随时轻点提前触发。
• 100 道精选关卡：涵盖入门、进阶、精巧、烧脑、大师五大章节，每关均设有最优参考步数（Par）。
• 清脆声效与触感：内置轻量合成音效与 Taptic Engine 触感反馈，可在设置中自由开关。
• 离线且纯净：完全免费、无内购、无广告、无账号登录，不收集任何个人数据，进度仅保存在本地手表。
```

### 新内容（版本说明）

```text
欢迎来到 Tiltroom v1.0！
• 5 大章节共 100 道原创重力解谜关卡
• 倾腕瞄准 + 重力蓄力快门，同时支持表盘滑动操作
• 新增音效与触感设置，完整支持简体中文与英文
```

---

## Privacy & Compliance Checklist

- [x] `PrivacyInfo.xcprivacy` declares `NSPrivacyTracking = false`, empty collected data types, and `NSPrivacyAccessedAPICategoryUserDefaults` (`CA92.1`).
- [x] `Info.plist` sets `WKWatchOnly = true`, `ITSAppUsesNonExemptEncryption = false`, and localized `NSMotionUsageDescription` via `InfoPlist.xcstrings`.
- [x] App Store Connect App Privacy: select **Data Not Collected**.
- [x] Live legal/support URLs verified under `https://tiltroom.yuler.dev` (`/privacy/`, `/terms/`, `/support/`).

## watchOS Screenshot Capture Checklist (Manual in Xcode Simulator)

Capture 4–5 shots in both **English** and **Simplified Chinese** on:

| Device Size              | Simulator Model                   | Resolution (px) | Status |
| ------------------------ | --------------------------------- | --------------- | ------ |
| 41mm                     | Apple Watch Series 9 (41mm)       | `352 × 430`     | [ ]    |
| 45mm                     | Apple Watch Series 9 (45mm)       | `396 × 484`     | [ ]    |
| 49mm (Ultra)             | Apple Watch Ultra 2 (49mm)        | `410 × 502`     | [ ]    |

Suggested shot list:
1. **Gameplay — Active Tilt Aim**: Level with marble, crate, key, hole, and gold edge glow + `→ Drop` / `→ 落下` charge capsule.
2. **Gameplay — Mid-Puzzle**: Clever/Tricky chapter board showing crate-and-hole puzzle depth.
3. **Level Picker**: Chapter list with cleared counts and Par gold dots.
4. **Settings**: Sound, Haptics, Auto-Charge, and Charge Speed options.

import { SITE_LINKS } from "@/lib/constants";
import type { SiteMessages } from "./types";

export const enMessages: SiteMessages = {
  header: {
    nav: {
      demo: "Play Demo",
      mechanic: "Gravity Shutter",
      features: "Features",
      install: "Install",
    },
    joinTestFlight: "Join TestFlight",
    switchLanguageAria: "Switch language",
  },
  footer: {
    metaLine: "Standalone Apple Watch App (Watch-only) · watchOS 10.0+ · TestFlight Public Beta",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    support: "Support",
    copyright: (year) => `© ${year} Tiltroom. All rights reserved.`,
    trademark:
      "Apple Watch, watchOS, and TestFlight are registered trademarks of Apple Inc.",
  },
  qr: {
    alt: "TestFlight installation QR code",
    loading: "Generating QR code...",
    caption: "Scan with iPhone Camera to open TestFlight",
  },
  landing: {
    hero: {
      betaBadge: "TestFlight Public Beta · Coming to App Store",
      watchOnlyBadge: "Standalone Watch-only App",
      titleLine1: "Tilt to aim,",
      titleLine2: "tap to drop.",
      subtitleBefore:
        "Tiltroom is a standalone gravity puzzle game built exclusively for Apple Watch. Its signature ",
      subtitleHighlight: "Gravity Shutter",
      subtitleAfter:
        " splits every move into two crisp steps—tilt your wrist to lock a direction, then tap the face to release—bringing tactile precision to a tiny screen.",
      ctaPrimary: "Join TestFlight Beta",
      ctaQr: "Scan with iPhone",
      qrDialogTitle: "Scan to Join TestFlight Beta",
      qrDialogDesc:
        "Point your iPhone camera at the QR code below. Once accepted, Tiltroom installs automatically to your paired Apple Watch.",
      qrDialogDirectLink: "Open invite link directly",
    },
    mechanic: {
      eyebrow: "GRAVITY SHUTTER",
      heading: "Why a Gravity Shutter instead of live tilting?",
      lead: "Live-tilt puzzles on a wrist trigger unintended moves the moment you shift your posture. Tiltroom separates aiming from releasing so every move feels deliberate.",
      step1Tag: "STEP 01 · TILT TO AIM",
      step1Title: "Tilt slightly, see the edge glow",
      step1Body:
        "Your Watch senses which edge points downward and lights up a warm-gold indicator along that side. Take your time reading the board—neither the marble nor the crates budge until you commit.",
      step1Note:
        "Hold your wrist flat to enter the safe dead zone—accidental taps won't trigger a drop.",
      step2Tag: "STEP 02 · TAP THE SHUTTER",
      step2Title: "Tap the face, slide all the way",
      step2Body:
        "Once aimed, tap the screen to trip the shutter. The marble and crates slide cleanly across the 4-way grid with crisp Apple Watch haptics on every impact and unlock.",
      step2Note:
        "Direct 4-way swipes on the face are also supported for effortless one-handed play.",
    },
    features: {
      eyebrow: "FEATURES",
      heading: "Crafted for Apple Watch. Nothing extra.",
      lead: "A pure native watchOS experience: launch and play immediately, pause anytime, no iPhone required, no interruptions.",
      mechanismsBadge: "6 Core Elements",
      mechanismsTitle: "Instant to grasp, endlessly layered",
      mechanismsDesc:
        "The entire game is built from six high-contrast elements that stay razor-sharp on compact OLED watch faces.",
      mechanisms: [
        {
          id: "marble",
          name: "Marble",
          desc: "A warm-gold marble that slides with gravity until stopped; gains an inner glow once carrying the key.",
        },
        {
          id: "key",
          name: "Key",
          desc: "Picked up automatically as the marble glides through, illuminating and unlocking the exit door.",
        },
        {
          id: "door",
          name: "Door",
          desc: "Acts like a solid wall while locked; glows gold and opens the moment you collect the key.",
        },
        {
          id: "hole",
          name: "Pit",
          desc: "A deep hazard ringed in ember orange. Fall in and the run fails—route around it or plug it with a crate.",
        },
        {
          id: "crate",
          name: "Crate",
          desc: "Slides alongside the marble under gravity. Use it as a mid-board stopper or drop it into pits to clear a path.",
        },
        {
          id: "wall",
          name: "Wall",
          desc: "Forms the grid maze and anchor points for planning the shortest Par-move solution.",
        },
      ],
      watchOnlyTitle: "100% Watch-only",
      watchOnlyDesc:
        "No bloated iPhone companion app. Installation, gameplay, and best-move records all live locally on your Apple Watch—clear a puzzle in 30 seconds.",
      watchOsCompat: "Requires watchOS 10.0 or later",
      levelsCount: (total) => `${total} Levels`,
      levelsTitle: "Handcrafted Puzzle Pack",
      levelsDesc:
        "From 1-move warmups to 30-move multi-crate brainteasers, every stage features an optimal Par challenge.",
      swipeTitle: "Direct Swipe Fallback",
      swipeDesc:
        "In addition to wrist-tilt aiming, swipe directly in any of the four directions on the watch face—perfect while lounging.",
      privacyTitle: "Local-Only · Zero Tracking",
      privacyDesc:
        "No accounts, no ads, no third-party analytics SDKs. All progress stays strictly on your Watch.",
    },
    install: {
      badge: "TESTFLIGHT PUBLIC BETA",
      heading: "Play on your Apple Watch today.",
      lead: "Tiltroom is free to try via Apple TestFlight ahead of its App Store release. Get it on your wrist in 3 quick steps:",
      steps: [
        {
          step: "01",
          title: "Install TestFlight on iPhone",
          desc: "Download Apple's free official TestFlight app from the App Store if you don't have it yet.",
        },
        {
          step: "02",
          title: "Open the Tiltroom invite",
          desc: "Tap the TestFlight button on this page or scan the QR code with your iPhone camera.",
        },
        {
          step: "03",
          title: "Install straight to Watch",
          desc: "As a Watch-only app, accepting the invite automatically pushes Tiltroom to your paired Apple Watch.",
        },
      ],
      openInvite: "Open TestFlight Invite",
      supportCta: "Need help? View Support",
    },
  },
  demo: {
    directions: {
      up: "Up",
      right: "Right",
      down: "Down",
      left: "Left",
    },
    toolbar: {
      badge: (total) => `Same ${total} Levels as Watch`,
      levelStatus: (id, total, name) => `Level ${id} / ${total} · ${name}`,
      prevLevelAria: "Previous level",
      nextLevelAria: "Next level",
      pickerLabel: (cleared, total) => `Levels (${cleared}/${total})`,
      unmuteAria: "Unmute sound",
      muteAria: "Mute sound",
      hideGyroAria: "Hide gyroscope",
      showGyroAria: "Show gyroscope",
      gyroButton: "Gyro",
      exitFullscreenAria: "Exit fullscreen",
      enterFullscreenAria: "Play fullscreen",
      exitLabel: "Exit",
      fullscreenLabel: "Fullscreen",
    },
    picker: {
      levelTitle: (id, name, par) => `Level ${id} · ${name} (Par ${par})`,
    },
    watch: {
      selectLevelAria: "Select level",
      undoAria: "Undo move",
      undoLabel: "Undo",
      dropLabel: "Drop",
      idleLabel: "Tilt / Swipe",
      restartAria: "Restart level",
    },
    gyro: {
      aimedHint: (dirLabel) => `Aimed ${dirLabel} · Release or tap Drop`,
      idleHint: "Drag the gyro to aim, release to drop",
      groupAria: "Gravity gyroscope controller",
      sectorAria: {
        up: "Aim up",
        right: "Aim right",
        down: "Aim down",
        left: "Aim left",
      },
      puckDrop: "Drop",
      puckIdle: "Gyro",
      footerHint: "Drag & release · Click direction then Drop · Arrow keys + Space",
    },
    keyboardCard: {
      focusedTitle: "Focused · Controls Active",
      unfocusedTitle: "Click Watch to Focus · Enable Keyboard",
      body: "Swipe directly on the watch face when focused, or use ↑ ↓ ← → arrow keys to aim and Space to drop.",
    },
    banners: {
      blocked: "Blocked",
      fell: "Fell into pit",
      cleared: "Cleared!",
      allCleared: (total) => `All ${total} levels cleared!`,
      aimFirst: "Aim first",
      hintExpanded: "Swipe the face or tap Gyro in the top bar",
      hintDefault: "Drag the gyro or swipe the watch face",
    },
  },
  legal: {
    backHome: "Back to Tiltroom Home",
    updatedDate: "Effective Date: November 30, 2026",
    privacy: {
      badge: "Zero Data Collection",
      title: "Privacy Policy",
      updatedMeta: (appName, bundleId) =>
        `Effective Date: November 30, 2026 · ${appName} (${bundleId})`,
      lead: "Tiltroom is a puzzle game that runs exclusively on Apple Watch. We do not collect, upload, or sell any personal data.",
      sections: [
        {
          heading: "1. No Personal Data Collected",
          paragraphs: [
            "The app has no registration or login, no ads, no analytics or crash-reporting SDKs, and no servers of our own. We never collect your name, email, device identifiers, location, health data, or gameplay behavior.",
          ],
        },
        {
          heading: "2. Information That Stays on Your Watch",
          paragraphs: [
            "During gameplay, your Watch reads wrist tilt angles to aim gravity. These readings are used only in the moment, never saved, and never leave your device.",
            "Cleared levels and best-move counts are stored locally on your Watch. Uninstalling the app deletes those records along with it, and they do not sync to iPhone or other watches.",
          ],
        },
        {
          heading: "3. Apple and Messages You Send Us",
          paragraphs: [
            "App Store downloads and installations are handled by Apple. We have no access to your Apple Account, payment details, or download history.",
            `If you email ${SITE_LINKS.supportEmail} or post on GitHub Issues, we only see what you choose to send and use it solely to reply to you.`,
          ],
        },
        {
          heading: "4. Scope of This Policy",
          paragraphs: [
            "This policy covers the Tiltroom app itself. This website only provides product information, the privacy policy, terms of use, and support pages without requiring sign-up.",
          ],
        },
      ],
      contactHeading: "5. Contact Us",
      contactBeforeEmail: "For privacy questions, email ",
      contactBetweenLinks: " or open an issue on ",
      contactAfterIssues: ".",
    },
    terms: {
      badge: "Legal",
      title: "Terms of Use",
      updatedMeta: (appName, bundleId) =>
        `Effective Date: November 30, 2026 · ${appName} (${bundleId})`,
      lead: "By downloading or using Tiltroom, you agree to these terms, which apply alongside Apple's Standard Licensed Application End User License Agreement (Standard EULA).",
      sections: [
        {
          heading: "1. License",
          paragraphs: [
            "Tiltroom is distributed via the App Store for your personal, non-commercial use on your Apple Watch. The app is free, with no in-app purchases and no subscriptions.",
            "This is a Watch-only app. There is no playable iPhone interface—after installing, open it on your paired Apple Watch.",
          ],
        },
        {
          heading: "2. Local Progress",
          paragraphs: [
            "Cleared levels and best-move records are stored only on your current Watch. Uninstalling the app, switching watches, or erasing local data will not automatically restore progress.",
          ],
        },
        {
          heading: "3. Safety",
          paragraphs: [
            "Do not play while driving, cycling, or whenever you need to watch the road.",
          ],
        },
        {
          heading: "4. Intellectual Property",
          paragraphs: [
            "Levels, visuals, copy, and source code belong to the developer. Do not copy or redistribute app content without permission.",
          ],
        },
        {
          heading: "5. Versions",
          paragraphs: [
            "The App Store release is the production version. TestFlight builds are previews where levels and controls may still change, and local progress is not guaranteed permanently.",
          ],
        },
      ],
    },
    support: {
      badge: "Support",
      title: "Support & FAQ",
      lead: "Tiltroom is a tilt puzzle game for Apple Watch. Tilt your wrist to aim gravity, then trip the shutter so the marble and crates slide until stopped by a wall. 100 levels in total—no separate iPhone app and no account required.",
      faqHeading: "Frequently Asked Questions",
      faqs: [
        {
          q: "How do I install Tiltroom on Apple Watch?",
          a: "Open the App Store on your paired iPhone and get Tiltroom. As a Watch-only app, it installs directly to your Apple Watch with no iPhone game interface. Requires watchOS 10 or later. During beta, you can also install via the TestFlight link on this site.",
        },
        {
          q: "How does the Gravity Shutter work?",
          a: "Tilt your wrist toward a side until the direction indicator lights up along the edge, then tap the face. Tapping while your wrist is flat does nothing to prevent misfires. You can also swipe in any of the 4 directions on the face or turn the Digital Crown to aim. Sliding across the key unlocks the door; falling into a pit fails the run; crates can block your slide or plug pits.",
        },
        {
          q: "Does progress sync to another Apple Watch?",
          a: "No. Cleared levels and best moves live only on that Watch. Uninstalling the app clears those records.",
        },
        {
          q: "Does the app collect any data?",
          a: "No. Wrist tilt readings are used on-device solely for aiming and are never uploaded. See our Privacy Policy for details.",
        },
        {
          q: "How do I report an issue?",
          a: `Email ${SITE_LINKS.supportEmail} or post on GitHub Issues. Please include your Apple Watch model and watchOS version.`,
        },
      ],
      feedbackHeading: "Report a Bug or Share Feedback",
      feedbackBeforeEmail: "Email ",
      feedbackAfterEmail:
        " or head to GitHub Issues. Please include your Apple Watch model and watchOS version.",
      feedbackButton: "Open GitHub Issues",
    },
  },
};

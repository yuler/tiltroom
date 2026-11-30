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
    privacy: {
      badge: "Zero Data Collection",
      title: "Privacy Policy",
      updatedMeta: (appName, bundleId) =>
        `Updated: November 2026 · App: ${appName} (Bundle ID: ${bundleId})`,
      sections: [
        {
          heading: "1. We Collect No Personal Data",
          body: "Tiltroom is a standalone Watch-only app that runs entirely on your device. It has no account registration or login, includes no third-party advertising or analytics SDKs, and never collects, stores, or uploads your name, email, device identifiers, location, or usage behavior.",
        },
        {
          heading: "2. Motion Sensors & Local Storage",
          body: "During gameplay, Tiltroom reads Apple Watch motion gravity vectors strictly in real time on-device to compute the Gravity Shutter aim direction. Sensor data is never recorded, persisted, or transmitted to any server. Your cleared levels and best-move records are stored locally on your Watch and are removed automatically if you uninstall the app.",
        },
        {
          heading: "3. TestFlight & Apple Diagnostics",
          body: "During the TestFlight public beta, if you choose to submit crash logs or written feedback via Apple TestFlight, that data is handled under Apple's Privacy Policy and TestFlight Terms of Service.",
        },
      ],
      contactHeading: "4. Contact Us",
      contactBeforeLink:
        "If you have any questions about this Privacy Policy, please reach out to the developer via ",
      contactAfterLink: ".",
    },
    terms: {
      badge: "Legal",
      title: "Terms of Use",
      updatedMeta: (appName, bundleId) =>
        `Updated: November 2026 · App: ${appName} (${bundleId})`,
      sections: [
        {
          heading: "1. License Scope",
          body: "Tiltroom is licensed to you for personal, non-commercial use on Apple Watch via Apple TestFlight and future App Store releases. You agree to comply with the Apple Media Services Terms and Conditions.",
        },
        {
          heading: "2. Public Beta Notice",
          body: "Builds distributed via TestFlight are pre-release beta versions. Level layouts, interaction details, and visuals may evolve between updates. Local progress is normally preserved across updates, but permanent data retention is not guaranteed for beta builds.",
        },
        {
          heading: "3. Safety Reminder",
          body: "Do not play Tiltroom while driving, cycling, or moving through environments that require your full attention.",
        },
        {
          heading: "4. Intellectual Property & Changes",
          body: "All level designs, visuals, copy, and source code in Tiltroom are protected by applicable intellectual property laws. We may update these terms when necessary and publish the revised effective date on this page.",
        },
      ],
    },
    support: {
      badge: "Support",
      title: "Support & FAQ",
      subtitle: (appName) =>
        `Installation help, controls guidance, and feedback channels for ${appName}.`,
      faqHeading: "Frequently Asked Questions",
      faqs: [
        {
          q: "How do I install Tiltroom on my Apple Watch?",
          a: "Install Apple's official TestFlight app on your paired iPhone, then open the TestFlight invite link on this site and accept the beta. As a Watch-only app, watchOS will automatically install it on your Apple Watch (you can also toggle 'Show App on Apple Watch' inside iPhone TestFlight → Tiltroom).",
        },
        {
          q: "Why doesn't tapping the watch face do anything when my wrist is flat?",
          a: "That's the Gravity Shutter anti-misfire dead zone. Tilt your wrist slightly until the warm-gold direction indicator lights up along an edge, then tap the face to release. You can also swipe directly in any of the 4 directions on the watch face.",
        },
        {
          q: "Does my progress sync if I uninstall the app or switch watches?",
          a: "Version 1 uses local-only Watch storage with no accounts or cloud sync. Uninstalling the app clears local progress and best-move records.",
        },
        {
          q: "How can I report a bug or suggest a level idea?",
          a: "Open an issue on GitHub Issues, or use the 'Send Beta Feedback' option inside TestFlight with screenshots and your watchOS version.",
        },
      ],
      feedbackHeading: "Report a Bug or Share Feedback",
      feedbackDesc:
        "Submit an issue on GitHub Issues—including your Apple Watch model and watchOS version helps a lot.",
      feedbackButton: "Open GitHub Issues",
    },
  },
};

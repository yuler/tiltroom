import XCTest
@testable import Tiltroom

final class PuzzleEngineTests: XCTestCase {
    func testAll100LevelsSolveAtExactPar() {
        XCTAssertEqual(LevelCatalog.all.count, 100)
        XCTAssertEqual(LevelCatalog.chapters.count, 5)
        for spec in LevelCatalog.all {
            XCTAssertEqual(
                spec.solution.count,
                spec.par,
                "Level \(spec.id) (\(spec.name)) par mismatch"
            )
            XCTAssertTrue(
                PuzzleEngine.verifySolution(for: spec),
                "Level \(spec.id) (\(spec.name)) solution did not win cleanly"
            )
        }
    }

    func testCrateTemporarilyPlugsHoleWithinSingleSlideThenReopens() {
        let parsed = PuzzleEngine.parse(grid: [
            "######",
            "#MC.H#",
            "#K..D#",
            "######",
        ])

        // Sliding right: crate hits hole and temporarily plugs it, marble glides across safely.
        let slideRight = PuzzleEngine.tilt(level: parsed.level, state: parsed.initialState, direction: .right)
        XCTAssertFalse(slideRight.dead)
        XCTAssertTrue(slideRight.didDropCrate)
        XCTAssertTrue(slideRight.state.crates.isEmpty)
        XCTAssertEqual(slideRight.state.marble, GridPoint(x: 4, y: 1))

        // On the next slide left then right, the hole is open again and marble falls in.
        let slideLeft = PuzzleEngine.tilt(level: parsed.level, state: slideRight.state, direction: .left)
        let backRight = PuzzleEngine.tilt(level: parsed.level, state: slideLeft.state, direction: .right)
        XCTAssertTrue(backRight.dead)
    }

    func testNoOpSlideIntoWallReturnsDidMoveFalse() {
        let parsed = PuzzleEngine.parse(grid: [
            "#####",
            "#MKD#",
            "#####",
        ])
        let result = PuzzleEngine.tilt(level: parsed.level, state: parsed.initialState, direction: .left)
        XCTAssertFalse(result.didMove)
        XCTAssertFalse(result.dead)
        XCTAssertFalse(result.won)
        XCTAssertEqual(result.state, parsed.initialState)
    }

    func testCrownOnLeftRotatesScreenGravity180Degrees() {
        let rightCrown = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, crownOnLeft: false)
        XCTAssertEqual(rightCrown.x, 0.4, accuracy: 1e-6)
        XCTAssertEqual(rightCrown.y, 0.3, accuracy: 1e-6)

        let leftCrown = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, crownOnLeft: true)
        XCTAssertEqual(leftCrown.x, -0.4, accuracy: 1e-6)
        XCTAssertEqual(leftCrown.y, -0.3, accuracy: 1e-6)
    }

    func testTiltMapperBaselineAsymmetricThresholdsAndHysteresis() {
        var config = TiltMapper.Config()
        config.smoothingAlpha = 1.0
        var mapper = TiltMapper(config: config)

        // First sample establishes viewing posture baseline (natural downward wrist tilt).
        let neutral = mapper.update(gx: 0.0, gy: -0.5, crownOnLeft: false)
        XCTAssertNil(neutral.direction)

        // Small upward pitch (-0.20 delta on screenY) exceeds pitch threshold (0.17) -> .up
        let pitchUp = mapper.update(gx: 0.0, gy: -0.3, crownOnLeft: false)
        XCTAssertEqual(pitchUp.direction, .up)

        // Pull back to -0.13 (between exit 0.11 and enter 0.17) -> stays .up due to hysteresis
        let holdUp = mapper.update(gx: 0.0, gy: -0.37, crownOnLeft: false)
        XCTAssertEqual(holdUp.direction, .up)

        // Pull back inside exit threshold (-0.05) -> releases to nil
        let released = mapper.update(gx: 0.0, gy: -0.45, crownOnLeft: false)
        XCTAssertNil(released.direction)

        // Roll right by +0.30 -> .right
        let rollRight = mapper.update(gx: 0.30, gy: -0.5, crownOnLeft: false)
        XCTAssertEqual(rollRight.direction, .right)
    }

    func testTiltMapperDownwardPitchIsMoreSensitiveToAvoidWristDownSleep() {
        var config = TiltMapper.Config()
        config.smoothingAlpha = 1.0
        var mapper = TiltMapper(config: config)

        // Establish baseline at screenY = 0.5
        _ = mapper.update(gx: 0.0, gy: -0.5, crownOnLeft: false)

        // +0.15 delta downward (screenY = 0.65) exceeds enterPitchDown (0.13) -> .down
        let pitchDown = mapper.update(gx: 0.0, gy: -0.65, crownOnLeft: false)
        XCTAssertEqual(pitchDown.direction, .down)

        // Return to neutral
        let neutral = mapper.update(gx: 0.0, gy: -0.5, crownOnLeft: false)
        XCTAssertNil(neutral.direction)

        // -0.15 delta upward (screenY = 0.35) stays below enterPitchUp (0.17) -> nil
        let smallUp = mapper.update(gx: 0.0, gy: -0.35, crownOnLeft: false)
        XCTAssertNil(smallUp.direction)
    }

    #if os(watchOS)
    func testScreenWakePolicyShortDimPreservesBaselineAndGuardsWakeTap() {
        var policy = ScreenWakePolicy(shortDimThreshold: 5.0, wakeTapGuardDuration: 0.25)
        let t0 = Date(timeIntervalSince1970: 1_000)

        // Initial activation recalibrates without wake tap guard.
        XCTAssertTrue(policy.markResumed(now: t0))
        XCTAssertFalse(policy.isWakeTapGuarded(now: t0))

        // Short dim (2s) preserves baseline and enables wake tap guard.
        policy.markPaused(isBackground: false, now: t0.addingTimeInterval(10))
        XCTAssertFalse(policy.markResumed(now: t0.addingTimeInterval(12)))
        XCTAssertTrue(policy.isWakeTapGuarded(now: t0.addingTimeInterval(12.1)))
        XCTAssertFalse(policy.isWakeTapGuarded(now: t0.addingTimeInterval(12.3)))

        // Long dim (8s) triggers recalibration.
        policy.markPaused(isBackground: false, now: t0.addingTimeInterval(20))
        XCTAssertTrue(policy.markResumed(now: t0.addingTimeInterval(28)))

        // Returning from background always recalibrates even if brief.
        policy.markPaused(isBackground: true, now: t0.addingTimeInterval(30))
        XCTAssertTrue(policy.markResumed(now: t0.addingTimeInterval(31)))
    }

    func testScreenWakePolicyDefaultThresholdAndKeepAwakeNudge() {
        var policy = ScreenWakePolicy()
        XCTAssertEqual(policy.shortDimThreshold, 15.0, accuracy: 1e-6)
        XCTAssertEqual(policy.keepAwakeNudgeThreshold, 11.0, accuracy: 1e-6)

        let t0 = Date(timeIntervalSince1970: 2_000)
        XCTAssertFalse(policy.shouldShowKeepAwakeNudge(now: t0))

        // Resuming starts the touch-inactivity clock.
        _ = policy.markResumed(now: t0)
        XCTAssertFalse(policy.shouldShowKeepAwakeNudge(now: t0.addingTimeInterval(10.9)))
        XCTAssertTrue(policy.shouldShowKeepAwakeNudge(now: t0.addingTimeInterval(11.0)))

        // Any direct touch resets the nudge timer.
        policy.markTouchActivity(now: t0.addingTimeInterval(11.5))
        XCTAssertFalse(policy.shouldShowKeepAwakeNudge(now: t0.addingTimeInterval(22.0)))
        XCTAssertTrue(policy.shouldShowKeepAwakeNudge(now: t0.addingTimeInterval(22.5)))

        // Pausing suppresses the nudge and a 12s dim preserves calibration under the 15s default.
        policy.markPaused(isBackground: false, now: t0.addingTimeInterval(23.0))
        XCTAssertFalse(policy.shouldShowKeepAwakeNudge(now: t0.addingTimeInterval(40.0)))
        XCTAssertFalse(policy.markResumed(now: t0.addingTimeInterval(35.0)))
    }
    #endif

    @MainActor
    func testGameControllerManualAdvanceAndTitleAnnouncement() async throws {
        let previousSoundEnabled = SoundEffects.isEnabled
        SoundEffects.isEnabled = false
        defer { SoundEffects.isEnabled = previousSoundEnabled }

        let suiteName = "cc.yuler.tiltroom.tests.gamecontroller.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suiteName))
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let levels = [
            LevelSpec(
                id: 1,
                name: "第一关",
                enName: "First",
                par: 1,
                grid: [
                    "#####",
                    "#MKD#",
                    "#####",
                ],
                solution: [.right]
            ),
            LevelSpec(
                id: 2,
                name: "第二关",
                enName: "Second",
                par: 1,
                grid: [
                    "#####",
                    "#MKD#",
                    "#####",
                ],
                solution: [.right]
            ),
        ]

        let controller = GameController(levels: levels, store: ProgressStore(defaults: defaults))
        XCTAssertTrue(controller.hasNextLevel)

        // Onboarding on level 0 suppresses title announcement banner.
        controller.selectLevel(index: 0, announceTitle: true)
        XCTAssertNil(controller.statusBanner)

        // Winning stays in .won instead of auto-advancing.
        controller.commit(.right)
        for _ in 0..<25 where controller.isAnimating {
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(controller.mode, .won)
        XCTAssertEqual(controller.levelIndex, 0)

        // Advancing moves to level 2 and announces its title.
        controller.advanceToNextLevel()
        XCTAssertEqual(controller.levelIndex, 1)
        XCTAssertEqual(controller.mode, .playing)
        XCTAssertFalse(controller.hasNextLevel)
        XCTAssertEqual(controller.statusBanner, "2 · \(levels[1].localizedName)")

        // Advancing from the final level wraps back to level 1.
        controller.completeOnboarding()
        controller.advanceToNextLevel()
        XCTAssertEqual(controller.levelIndex, 0)
        XCTAssertTrue(controller.hasNextLevel)
        XCTAssertEqual(controller.statusBanner, "1 · \(levels[0].localizedName)")
    }

    func testLevelProgressDecodesLegacyPayloadWithoutOnboardingFlag() throws {
        let freshData = Data(#"{"currentLevelIndex":0,"bestMovesByLevelId":{}}"#.utf8)
        let fresh = try JSONDecoder().decode(LevelProgress.self, from: freshData)
        XCTAssertFalse(fresh.hasCompletedOnboarding)

        let veteranData = Data(#"{"currentLevelIndex":3,"bestMovesByLevelId":{"1":4}}"#.utf8)
        let veteran = try JSONDecoder().decode(LevelProgress.self, from: veteranData)
        XCTAssertTrue(veteran.hasCompletedOnboarding)
    }

    func testLevelSpecLocalizedNameFollowsProvidedLocale() {
        let spec = LevelSpec(
            id: 1,
            name: "第一步",
            enName: "First Step",
            par: 2,
            grid: ["####", "#MD#", "####"],
            solution: [.right]
        )

        XCTAssertEqual(spec.localizedName(for: Locale(identifier: "zh-Hans")), "第一步")
        XCTAssertEqual(spec.localizedName(for: Locale(identifier: "zh_CN")), "第一步")
        XCTAssertEqual(spec.localizedName(for: Locale(identifier: "en_US")), "First Step")
        XCTAssertEqual(spec.localizedName(for: Locale(identifier: "ja_JP")), "First Step")

        let fallbackSpec = LevelSpec(
            id: 2,
            name: "无英文名",
            enName: nil,
            par: 1,
            grid: ["####", "#MD#", "####"],
            solution: [.right]
        )
        XCTAssertEqual(fallbackSpec.localizedName(for: Locale(identifier: "en_US")), "无英文名")

        for level in LevelCatalog.all {
            XCTAssertFalse((level.enName ?? "").isEmpty, "Level \(level.id) missing enName")
        }
    }

    func testLevelProgressUnlocksLinearlyAndMigratesLegacyClears() {
        let levels = LevelCatalog.all

        let fresh = LevelProgress()
        XCTAssertEqual(fresh.highestUnlockedIndex(levels: levels), 0)
        XCTAssertTrue(fresh.isUnlocked(index: 0, levels: levels))
        XCTAssertFalse(fresh.isUnlocked(index: 1, levels: levels))

        let clearedFirst = LevelProgress(bestMovesByLevelId: [1: 2])
        XCTAssertEqual(clearedFirst.highestUnlockedIndex(levels: levels), 1)
        XCTAssertTrue(clearedFirst.isUnlocked(index: 0, levels: levels))
        XCTAssertTrue(clearedFirst.isUnlocked(index: 1, levels: levels))
        XCTAssertFalse(clearedFirst.isUnlocked(index: 2, levels: levels))

        // Legacy non-contiguous progress unlocks up to maxClearedIndex + 1.
        let legacy = LevelProgress(bestMovesByLevelId: [10: 5])
        XCTAssertEqual(legacy.highestUnlockedIndex(levels: levels), 10)
        XCTAssertTrue(legacy.isUnlocked(index: 10, levels: levels))
        XCTAssertFalse(legacy.isUnlocked(index: 11, levels: levels))

        // Clearing the final level caps highestUnlockedIndex at levels.count - 1.
        let allDone = LevelProgress(bestMovesByLevelId: [100: 20])
        XCTAssertEqual(allDone.highestUnlockedIndex(levels: levels), levels.count - 1)
    }

    @MainActor
    func testGameControllerBlocksSelectingLockedLevelAndClampsInitialIndex() {
        let suiteName = "cc.yuler.tiltroom.tests.unlock.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suiteName)!
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let store = ProgressStore(defaults: defaults, key: "progress")
        // Saved index points to level 20 (index 19), but only level 1 is cleared.
        store.save(LevelProgress(currentLevelIndex: 19, bestMovesByLevelId: [1: 2]))

        let controller = GameController(levels: LevelCatalog.all, store: store)
        XCTAssertEqual(controller.highestUnlockedIndex, 1)
        XCTAssertEqual(controller.levelIndex, 1)

        // Selecting a locked level is ignored.
        controller.selectLevel(index: 5)
        XCTAssertEqual(controller.levelIndex, 1)

        // Selecting an already-unlocked earlier level works.
        controller.selectLevel(index: 0)
        XCTAssertEqual(controller.levelIndex, 0)
    }
}

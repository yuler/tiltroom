import XCTest
@testable import Tiltroom

final class SyncEngineTests: XCTestCase {
    func testMergeProgressUnionsBestMovesKeepingMinimumAndFollowsNewerLevelIndex() {
        let levels = LevelCatalog.all
        let local = LevelProgress(
            currentLevelIndex: 2,
            bestMovesByLevelId: [1: 5, 2: 6],
            hasCompletedOnboarding: true,
            resetEpoch: 0,
            currentLevelUpdatedAt: 100
        )
        let remote = ProgressSyncSnapshot(
            resetEpoch: 0,
            currentLevelIndex: 4,
            currentLevelUpdatedAt: 200,
            bestMovesByLevelId: [1: 3, 3: 4, 4: 7]
        )

        let merged = SyncEngine.mergeProgress(local: local, remote: remote, levels: levels)
        XCTAssertEqual(merged.bestMovesByLevelId, [1: 3, 2: 6, 3: 4, 4: 7])
        XCTAssertEqual(merged.currentLevelIndex, 4)
        XCTAssertEqual(merged.currentLevelUpdatedAt, 200)
        XCTAssertTrue(merged.hasCompletedOnboarding)
        XCTAssertEqual(merged.resetEpoch, 0)
    }

    func testMergeProgressClampsRemoteLevelIndexToHighestUnlocked() {
        let levels = LevelCatalog.all
        let local = LevelProgress(
            currentLevelIndex: 0,
            bestMovesByLevelId: [:],
            hasCompletedOnboarding: false,
            resetEpoch: 0,
            currentLevelUpdatedAt: 10
        )
        let remote = ProgressSyncSnapshot(
            resetEpoch: 0,
            currentLevelIndex: 50,
            currentLevelUpdatedAt: 20,
            bestMovesByLevelId: [1: 2]
        )

        let merged = SyncEngine.mergeProgress(local: local, remote: remote, levels: levels)
        XCTAssertEqual(merged.highestUnlockedIndex(levels: levels), 1)
        XCTAssertEqual(merged.currentLevelIndex, 1)
        XCTAssertFalse(merged.hasCompletedOnboarding)
    }

    func testMergeProgressHigherResetEpochClearsProgressAndIgnoresStaleSnapshots() {
        let levels = LevelCatalog.all
        let veteran = LevelProgress(
            currentLevelIndex: 10,
            bestMovesByLevelId: [1: 2, 2: 3, 10: 8],
            hasCompletedOnboarding: true,
            resetEpoch: 1,
            currentLevelUpdatedAt: 500
        )
        let remoteReset = ProgressSyncSnapshot(
            resetEpoch: 2,
            currentLevelIndex: 0,
            currentLevelUpdatedAt: 600,
            bestMovesByLevelId: [:]
        )

        let afterReset = SyncEngine.mergeProgress(local: veteran, remote: remoteReset, levels: levels)
        XCTAssertEqual(afterReset.resetEpoch, 2)
        XCTAssertTrue(afterReset.bestMovesByLevelId.isEmpty)
        XCTAssertEqual(afterReset.currentLevelIndex, 0)
        // Onboarding stays local per device.
        XCTAssertTrue(afterReset.hasCompletedOnboarding)

        // A stale offline device sending epoch 1 must not resurrect cleared levels.
        let staleRemote = ProgressSyncSnapshot(
            resetEpoch: 1,
            currentLevelIndex: 10,
            currentLevelUpdatedAt: 999,
            bestMovesByLevelId: [1: 2, 10: 8]
        )
        let stillReset = SyncEngine.mergeProgress(local: afterReset, remote: staleRemote, levels: levels)
        XCTAssertEqual(stillReset, afterReset)
    }

    func testMergeWatchSettingsUsesLastWriteWinsAndPreservesLocalTiltSetting() {
        let local = WatchSettingsEnvelope(
            soundEnabled: true,
            hapticsEnabled: true,
            holdToFillEnabled: true,
            chargeSpeed: .standard,
            updatedAt: 100
        )
        let olderRemote = WatchSettingsEnvelope(
            soundEnabled: false,
            hapticsEnabled: false,
            holdToFillEnabled: false,
            chargeSpeed: .fast,
            updatedAt: 50
        )
        XCTAssertEqual(SyncEngine.mergeWatchSettings(local: local, remote: olderRemote), local)

        let newerRemote = WatchSettingsEnvelope(
            soundEnabled: false,
            hapticsEnabled: false,
            holdToFillEnabled: false,
            chargeSpeed: .slow,
            updatedAt: 200
        )
        XCTAssertEqual(SyncEngine.mergeWatchSettings(local: local, remote: newerRemote), newerRemote)

        let localApp = AppSettings(
            soundEnabled: true,
            hapticsEnabled: true,
            tiltEnabled: false,
            holdToFillEnabled: true,
            chargeSpeed: .standard
        )
        let applied = newerRemote.applying(to: localApp)
        XCTAssertFalse(applied.soundEnabled)
        XCTAssertFalse(applied.hapticsEnabled)
        XCTAssertFalse(applied.holdToFillEnabled)
        XCTAssertEqual(applied.chargeSpeed, .slow)
        XCTAssertFalse(applied.tiltEnabled)
    }

    func testTiltMapperScreenGravityAllOrientations() {
        let portrait = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, orientation: .portrait)
        XCTAssertEqual(portrait.x, 0.4, accuracy: 1e-6)
        XCTAssertEqual(portrait.y, 0.3, accuracy: 1e-6)

        let upsideDown = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, orientation: .portraitUpsideDown)
        XCTAssertEqual(upsideDown.x, -0.4, accuracy: 1e-6)
        XCTAssertEqual(upsideDown.y, -0.3, accuracy: 1e-6)

        let landscapeRight = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, orientation: .landscapeRight)
        XCTAssertEqual(landscapeRight.x, 0.3, accuracy: 1e-6)
        XCTAssertEqual(landscapeRight.y, -0.4, accuracy: 1e-6)

        let landscapeLeft = TiltMapper.screenGravity(gx: 0.4, gy: -0.3, orientation: .landscapeLeft)
        XCTAssertEqual(landscapeLeft.x, -0.3, accuracy: 1e-6)
        XCTAssertEqual(landscapeLeft.y, 0.4, accuracy: 1e-6)
    }

    func testLegacyAppSettingsAndProgressDecodeCleanly() throws {
        let legacySettingsData = Data(#"{"soundEnabled":false,"hapticsEnabled":true,"holdToFillEnabled":false,"chargeSpeed":"fast"}"#.utf8)
        let decodedSettings = try JSONDecoder().decode(AppSettings.self, from: legacySettingsData)
        XCTAssertFalse(decodedSettings.soundEnabled)
        XCTAssertTrue(decodedSettings.hapticsEnabled)
        XCTAssertTrue(decodedSettings.tiltEnabled)
        XCTAssertFalse(decodedSettings.holdToFillEnabled)
        XCTAssertEqual(decodedSettings.chargeSpeed, .fast)

        let legacyProgressData = Data(#"{"currentLevelIndex":2,"bestMovesByLevelId":{"1":3,"2":4}}"#.utf8)
        let decodedProgress = try JSONDecoder().decode(LevelProgress.self, from: legacyProgressData)
        XCTAssertEqual(decodedProgress.currentLevelIndex, 2)
        XCTAssertEqual(decodedProgress.resetEpoch, 0)
        XCTAssertEqual(decodedProgress.currentLevelUpdatedAt, 0)
        XCTAssertTrue(decodedProgress.hasCompletedOnboarding)
    }

    @MainActor
    func testGameControllerResetIncrementsEpochAndApplySyncedProgressUpdatesBoard() throws {
        let suiteName = "cc.yuler.tiltroom.tests.sync.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suiteName))
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let store = ProgressStore(defaults: defaults)
        store.save(LevelProgress(currentLevelIndex: 1, bestMovesByLevelId: [1: 2], hasCompletedOnboarding: true))

        let controller = GameController(levels: LevelCatalog.all, store: store)
        var emitted: [LevelProgress] = []
        controller.onLocalProgressChanged = { emitted.append($0) }

        controller.resetAllProgress()
        XCTAssertEqual(controller.progress.resetEpoch, 1)
        XCTAssertTrue(controller.progress.bestMovesByLevelId.isEmpty)
        XCTAssertEqual(controller.levelIndex, 0)
        XCTAssertEqual(emitted.last?.resetEpoch, 1)

        // Applying a synced snapshot that unlocks and selects level 3 switches board cleanly.
        let synced = LevelProgress(
            currentLevelIndex: 2,
            bestMovesByLevelId: [1: 2, 2: 3],
            hasCompletedOnboarding: true,
            resetEpoch: 1,
            currentLevelUpdatedAt: Date().timeIntervalSince1970 + 10
        )
        controller.applySyncedProgress(synced)
        XCTAssertEqual(controller.levelIndex, 2)
        XCTAssertEqual(controller.progress.bestMovesByLevelId, [1: 2, 2: 3])
    }
}

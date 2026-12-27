import XCTest
@testable import Tiltroom

final class SettingsStoreTests: XCTestCase {
    func testAppSettingsDefaults() {
        let settings = AppSettings()

        XCTAssertTrue(settings.soundEnabled)
        XCTAssertTrue(settings.hapticsEnabled)
        XCTAssertTrue(settings.holdToFillEnabled)
        XCTAssertEqual(settings.chargeSpeed, .standard)
    }

    func testSettingsStoreRoundTripPersistence() throws {
        let suiteName = "cc.yuler.tiltroom.tests.settings.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suiteName))
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let store = SettingsStore(defaults: defaults)
        XCTAssertEqual(store.load(), AppSettings())

        let updated = AppSettings(
            soundEnabled: false,
            hapticsEnabled: false,
            holdToFillEnabled: false,
            chargeSpeed: .fast
        )
        store.save(updated)

        let reloaded = SettingsStore(defaults: defaults).load()
        XCTAssertEqual(reloaded, updated)
    }

    @MainActor
    func testSettingsControllerPersistsChanges() throws {
        let suiteName = "cc.yuler.tiltroom.tests.controller.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suiteName))
        defer { defaults.removePersistentDomain(forName: suiteName) }

        let store = SettingsStore(defaults: defaults)
        let controller = SettingsController(store: store)
        controller.settings.soundEnabled = false
        controller.settings.chargeSpeed = .slow

        let reloaded = SettingsController(store: SettingsStore(defaults: defaults))
        XCTAssertFalse(reloaded.settings.soundEnabled)
        XCTAssertEqual(reloaded.settings.chargeSpeed, .slow)
    }

    func testChargeSpeedPresetDurationOrdering() {
        XCTAssertEqual(ChargeSpeedPreset.fast.duration, 0.45, accuracy: 1e-6)
        XCTAssertEqual(ChargeSpeedPreset.standard.duration, 0.65, accuracy: 1e-6)
        XCTAssertEqual(ChargeSpeedPreset.slow.duration, 0.95, accuracy: 1e-6)
        XCTAssertLessThan(ChargeSpeedPreset.fast.duration, ChargeSpeedPreset.standard.duration)
        XCTAssertLessThan(ChargeSpeedPreset.standard.duration, ChargeSpeedPreset.slow.duration)
    }

    func testSfxSynthRendersValidBoundedSamplesForAllCues() {
        let sampleRate = 22_050.0
        for cue in SfxCue.allCases {
            let samples = SfxSynth.render(cue: cue, sampleRate: sampleRate)
            XCTAssertFalse(samples.isEmpty, "Expected non-empty PCM buffer for \(cue)")

            var peak: Float = 0
            for sample in samples {
                XCTAssertTrue(sample.isFinite, "Sample must be finite for \(cue)")
                XCTAssertGreaterThanOrEqual(sample, -1.0, "Sample below -1 for \(cue)")
                XCTAssertLessThanOrEqual(sample, 1.0, "Sample above 1 for \(cue)")
                peak = max(peak, abs(sample))
            }
            XCTAssertGreaterThan(peak, 0.15, "Expected clearly audible signal for \(cue)")
        }
    }

    @MainActor
    func testSoundEffectsUsesPlaybackSessionWithMixWithOthers() {
        XCTAssertEqual(SoundEffects.preferredSessionCategory, .playback)
        XCTAssertTrue(SoundEffects.preferredSessionOptions.contains(.mixWithOthers))
    }
}

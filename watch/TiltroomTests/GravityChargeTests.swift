import XCTest
@testable import Tiltroom

final class GravityChargeTests: XCTestCase {
    func testLinearChargingTriggersAtDuration() {
        var tracker = GravityChargeTracker()

        XCTAssertNil(
            tracker.update(lockedDirection: .right, dt: 0.25, isEnabled: true, duration: 0.5, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0.5, accuracy: 1e-6)
        XCTAssertEqual(tracker.chargingDirection, .right)
        XCTAssertFalse(tracker.requiresNeutralReturn)

        XCTAssertNil(
            tracker.update(lockedDirection: .right, dt: 0.15, isEnabled: true, duration: 0.5, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0.8, accuracy: 1e-6)

        let triggered = tracker.update(
            lockedDirection: .right,
            dt: 0.10,
            isEnabled: true,
            duration: 0.5,
            canCharge: true
        )
        XCTAssertEqual(triggered, .right)
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertNil(tracker.chargingDirection)
        XCTAssertTrue(tracker.requiresNeutralReturn)
    }

    func testSwitchingDirectionMidChargeResetsProgress() {
        var tracker = GravityChargeTracker()

        _ = tracker.update(lockedDirection: .up, dt: 0.4, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertEqual(tracker.chargingDirection, .up)
        XCTAssertGreaterThan(tracker.progress, 0.5)

        let triggered = tracker.update(
            lockedDirection: .left,
            dt: 0.13,
            isEnabled: true,
            duration: 0.65,
            canCharge: true
        )
        XCTAssertNil(triggered)
        XCTAssertEqual(tracker.chargingDirection, .left)
        XCTAssertEqual(tracker.progress, 0.2, accuracy: 1e-6)
    }

    func testRequiresNeutralReturnAfterTriggerBeforeChargingAgain() {
        var tracker = GravityChargeTracker()

        let first = tracker.update(
            lockedDirection: .down,
            dt: 0.65,
            isEnabled: true,
            duration: 0.65,
            canCharge: true
        )
        XCTAssertEqual(first, .down)
        XCTAssertTrue(tracker.requiresNeutralReturn)

        // Holding the same or another direction without returning to neutral must not charge or trigger.
        XCTAssertNil(
            tracker.update(lockedDirection: .down, dt: 1.0, isEnabled: true, duration: 0.65, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertTrue(tracker.requiresNeutralReturn)

        XCTAssertNil(
            tracker.update(lockedDirection: .up, dt: 1.0, isEnabled: true, duration: 0.65, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertTrue(tracker.requiresNeutralReturn)

        // Returning to neutral clears the guard.
        XCTAssertNil(
            tracker.update(lockedDirection: nil, dt: 0.02, isEnabled: true, duration: 0.65, canCharge: true)
        )
        XCTAssertFalse(tracker.requiresNeutralReturn)

        // Now charging works again.
        XCTAssertNil(
            tracker.update(lockedDirection: .down, dt: 0.325, isEnabled: true, duration: 0.65, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0.5, accuracy: 1e-6)
        XCTAssertEqual(tracker.chargingDirection, .down)
    }

    func testManualTriggerResetsProgressAndRequiresNeutralReturn() {
        var tracker = GravityChargeTracker()

        _ = tracker.update(lockedDirection: .right, dt: 0.4, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertGreaterThan(tracker.progress, 0)

        tracker.markManualTrigger()
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertNil(tracker.chargingDirection)
        XCTAssertTrue(tracker.requiresNeutralReturn)

        // Holding direction does not charge until returning to neutral.
        XCTAssertNil(
            tracker.update(lockedDirection: .right, dt: 1.0, isEnabled: true, duration: 0.65, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)

        _ = tracker.update(lockedDirection: nil, dt: 0.02, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertFalse(tracker.requiresNeutralReturn)

        let retriggered = tracker.update(
            lockedDirection: .right,
            dt: 0.65,
            isEnabled: true,
            duration: 0.65,
            canCharge: true
        )
        XCTAssertEqual(retriggered, .right)
    }

    func testDisabledOrCanChargeFalseResetsProgressAndNeverTriggers() {
        var tracker = GravityChargeTracker()

        _ = tracker.update(lockedDirection: .left, dt: 0.3, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertGreaterThan(tracker.progress, 0)

        // Disabled resets progress and never triggers.
        XCTAssertNil(
            tracker.update(lockedDirection: .left, dt: 1.0, isEnabled: false, duration: 0.65, canCharge: true)
        )
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertNil(tracker.chargingDirection)

        // Charge partway again, then block with canCharge == false.
        _ = tracker.update(lockedDirection: .left, dt: 0.3, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertGreaterThan(tracker.progress, 0)

        XCTAssertNil(
            tracker.update(lockedDirection: .left, dt: 1.0, isEnabled: true, duration: 0.65, canCharge: false)
        )
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertNil(tracker.chargingDirection)
    }

    func testResetClearsAllState() {
        var tracker = GravityChargeTracker()
        _ = tracker.update(lockedDirection: .up, dt: 0.65, isEnabled: true, duration: 0.65, canCharge: true)
        XCTAssertTrue(tracker.requiresNeutralReturn)

        tracker.reset()
        XCTAssertEqual(tracker.progress, 0, accuracy: 1e-6)
        XCTAssertNil(tracker.chargingDirection)
        XCTAssertFalse(tracker.requiresNeutralReturn)
    }
}

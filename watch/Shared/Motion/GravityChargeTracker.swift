import Foundation

/// Pure, deterministic state machine for Gravity Controls hold-to-fill confirmation.
///
/// Tracks charge progress while a wrist tilt direction stays locked, fires once when
/// progress reaches 1.0, and requires returning to neutral (`nil`) before arming again
/// so players never trigger accidental double-slides.
public struct GravityChargeTracker: Equatable, Sendable {
    public private(set) var progress: Double = 0
    public private(set) var chargingDirection: Direction?
    public private(set) var requiresNeutralReturn: Bool = false

    public init() {}

    public mutating func update(
        lockedDirection: Direction?,
        dt: TimeInterval,
        isEnabled: Bool,
        duration: TimeInterval,
        canCharge: Bool
    ) -> Direction? {
        if requiresNeutralReturn {
            if lockedDirection == nil {
                requiresNeutralReturn = false
            }
            progress = 0
            chargingDirection = nil
            return nil
        }

        guard isEnabled, canCharge, let dir = lockedDirection, duration > 0 else {
            progress = 0
            chargingDirection = nil
            return nil
        }

        if chargingDirection != dir {
            chargingDirection = dir
            progress = 0
        }

        let step = max(0, dt) / duration
        progress = min(1.0, progress + step)

        if progress >= 1.0 {
            progress = 0
            chargingDirection = nil
            requiresNeutralReturn = true
            return dir
        }

        return nil
    }

    public mutating func markManualTrigger() {
        progress = 0
        chargingDirection = nil
        requiresNeutralReturn = true
    }

    public mutating func reset() {
        progress = 0
        chargingDirection = nil
        requiresNeutralReturn = false
    }
}

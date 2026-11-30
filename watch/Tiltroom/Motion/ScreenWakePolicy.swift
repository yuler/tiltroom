import Foundation

/// Tracks watchOS Always-On dim / background transitions and touch activity so
/// short accidental dims preserve tilt calibration, wake taps do not misfire
/// the shutter, and long hands-free tilt streaks can show a gentle keep-awake nudge.
public struct ScreenWakePolicy: Sendable {
    public let shortDimThreshold: TimeInterval
    public let wakeTapGuardDuration: TimeInterval
    public let keepAwakeNudgeThreshold: TimeInterval

    private var hasActivatedOnce: Bool = false
    private var isPaused: Bool = false
    private var pausedAt: Date?
    private var pausedFromBackground: Bool = false
    private var wakeGuardUntil: Date = .distantPast
    private var lastTouchActivityAt: Date?

    public init(
        shortDimThreshold: TimeInterval = 15.0,
        wakeTapGuardDuration: TimeInterval = 0.25,
        keepAwakeNudgeThreshold: TimeInterval = 11.0
    ) {
        self.shortDimThreshold = shortDimThreshold
        self.wakeTapGuardDuration = wakeTapGuardDuration
        self.keepAwakeNudgeThreshold = keepAwakeNudgeThreshold
    }

    /// Records a transition into dimmed (Always-On) or non-active/background state.
    public mutating func markPaused(isBackground: Bool, now: Date = Date()) {
        if !isPaused {
            isPaused = true
            pausedAt = now
            pausedFromBackground = isBackground
        } else if isBackground {
            pausedFromBackground = true
        }
        lastTouchActivityAt = nil
    }

    /// Records return to active full-brightness gameplay and returns whether the
    /// tilt baseline should be recalibrated.
    public mutating func markResumed(now: Date = Date()) -> Bool {
        lastTouchActivityAt = now
        if !hasActivatedOnce {
            hasActivatedOnce = true
            isPaused = false
            pausedAt = nil
            pausedFromBackground = false
            return true
        }

        guard isPaused else {
            return false
        }

        let elapsed = pausedAt.map { now.timeIntervalSince($0) } ?? .infinity
        let shouldRecalibrate = pausedFromBackground || elapsed > shortDimThreshold

        isPaused = false
        pausedAt = nil
        pausedFromBackground = false
        wakeGuardUntil = now.addingTimeInterval(wakeTapGuardDuration)
        return shouldRecalibrate
    }

    /// Records direct touch / button / Digital Crown interaction that resets the
    /// watchOS display wake timer.
    public mutating func markTouchActivity(now: Date = Date()) {
        lastTouchActivityAt = now
    }

    public func isWakeTapGuarded(now: Date = Date()) -> Bool {
        now < wakeGuardUntil
    }

    public func shouldShowKeepAwakeNudge(now: Date = Date()) -> Bool {
        guard !isPaused, let lastTouchActivityAt else { return false }
        return now.timeIntervalSince(lastTouchActivityAt) >= keepAwakeNudgeThreshold
    }
}

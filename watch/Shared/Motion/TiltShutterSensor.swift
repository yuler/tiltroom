import CoreMotion
import Foundation
#if os(watchOS)
import WatchKit
#elseif os(iOS)
import UIKit
#endif

@MainActor
public final class TiltShutterSensor: ObservableObject {
    @Published public private(set) var lockedDirection: Direction?
    @Published public private(set) var tiltIntensity: Double = 0
    @Published public private(set) var chargeProgress: Double = 0
    @Published public private(set) var isAvailable: Bool = false

    public var isHoldToFillEnabled: Bool = true {
        didSet {
            if !isHoldToFillEnabled {
                syncChargeSuppression()
            }
        }
    }
    public var chargeDuration: TimeInterval = 0.65
    public var isChargingAllowed: Bool = true {
        didSet {
            if !isChargingAllowed {
                syncChargeSuppression()
            }
        }
    }

    private let motionManager = CMMotionManager()
    private let motionQueue: OperationQueue = {
        let queue = OperationQueue()
        queue.name = "cc.yuler.tiltroom.motion"
        queue.maxConcurrentOperationCount = 1
        return queue
    }()

    private var mapper = TiltMapper()
    private var chargeTracker = GravityChargeTracker()
    private var lastSampleTimestamp: Date?
    private var lastLockedDirection: Direction?
    private var lastLockedAt: Date = .distantPast
    private var lastOrientation: ScreenTiltOrientation = .portrait
    private let latchWindow: TimeInterval = 0.24
    private var isRunning = false

    public var onDirectionLocked: ((Direction) -> Void)?
    public var onChargeTriggered: ((Direction) -> Void)?

    public init() {
        isAvailable = motionManager.isDeviceMotionAvailable
    }

    public func start(recalibrate: Bool = true) {
        isAvailable = motionManager.isDeviceMotionAvailable
        guard isAvailable else { return }
        if recalibrate {
            mapper.resetBaseline()
            lockedDirection = nil
            tiltIntensity = 0
            chargeTracker.reset()
            chargeProgress = 0
            lastSampleTimestamp = nil
        }
        guard !isRunning else { return }
        isRunning = true
        lastSampleTimestamp = nil
        lastOrientation = currentOrientation()

        motionManager.deviceMotionUpdateInterval = 1.0 / 50.0
        motionManager.startDeviceMotionUpdates(to: motionQueue) { [weak self] motion, _ in
            guard let motion else { return }
            let gx = motion.gravity.x
            let gy = motion.gravity.y
            Task { @MainActor [weak self] in
                self?.processGravity(gx: gx, gy: gy)
            }
        }
    }

    public func stop() {
        guard isRunning else { return }
        isRunning = false
        motionManager.stopDeviceMotionUpdates()
        mapper.clearLock()
        lockedDirection = nil
        tiltIntensity = 0
        chargeTracker.reset()
        chargeProgress = 0
        lastSampleTimestamp = nil
    }

    public func recalibrate() {
        mapper.resetBaseline()
        lockedDirection = nil
        lastLockedDirection = nil
        tiltIntensity = 0
        chargeTracker.reset()
        chargeProgress = 0
        lastSampleTimestamp = nil
    }

    public func markShutterFired() {
        chargeTracker.markManualTrigger()
        chargeProgress = 0
    }

    /// Returns the live locked direction, or a recently latched direction within `latchWindow`
    /// to absorb micro-jitter from tapping or pinching the device.
    public func directionForShutter(now: Date = Date()) -> Direction? {
        if let lockedDirection {
            return lockedDirection
        }
        if let lastLockedDirection, now.timeIntervalSince(lastLockedAt) <= latchWindow {
            return lastLockedDirection
        }
        return nil
    }

    private func currentOrientation() -> ScreenTiltOrientation {
        #if os(watchOS)
        return WKInterfaceDevice.current().crownOrientation == .left ? .portraitUpsideDown : .portrait
        #elseif os(iOS)
        let scenes = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
        let activeScene = scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first
        let interfaceOrientation = activeScene?.effectiveGeometry.interfaceOrientation ?? .portrait
        switch interfaceOrientation {
        case .portraitUpsideDown:
            return .portraitUpsideDown
        case .landscapeLeft:
            return .landscapeLeft
        case .landscapeRight:
            return .landscapeRight
        default:
            return .portrait
        }
        #else
        return .portrait
        #endif
    }

    private func processGravity(gx: Double, gy: Double) {
        guard isRunning else { return }
        let now = Date()
        let rawDt = lastSampleTimestamp.map { now.timeIntervalSince($0) } ?? 0
        let dt = min(0.1, max(0, rawDt))
        lastSampleTimestamp = now

        let orientation = currentOrientation()
        if orientation != lastOrientation {
            lastOrientation = orientation
            mapper.resetBaseline()
            lockedDirection = nil
            tiltIntensity = 0
            chargeTracker.reset()
            chargeProgress = 0
        }

        let previous = lockedDirection
        let sample = mapper.update(gx: gx, gy: gy, orientation: orientation)
        lockedDirection = sample.direction
        tiltIntensity = sample.intensity
        if let dir = sample.direction {
            lastLockedDirection = dir
            lastLockedAt = now
            if dir != previous {
                onDirectionLocked?(dir)
            }
        }

        let triggered = chargeTracker.update(
            lockedDirection: sample.direction,
            dt: dt,
            isEnabled: isHoldToFillEnabled,
            duration: chargeDuration,
            canCharge: isChargingAllowed
        )
        if chargeProgress != chargeTracker.progress {
            chargeProgress = chargeTracker.progress
        }
        if let triggered {
            onChargeTriggered?(triggered)
        }
    }

    private func syncChargeSuppression() {
        _ = chargeTracker.update(
            lockedDirection: lockedDirection,
            dt: 0,
            isEnabled: isHoldToFillEnabled,
            duration: chargeDuration,
            canCharge: isChargingAllowed
        )
        if chargeProgress != chargeTracker.progress {
            chargeProgress = chargeTracker.progress
        }
    }
}

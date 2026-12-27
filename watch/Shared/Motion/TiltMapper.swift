import Foundation

public enum ScreenTiltOrientation: Equatable, Sendable {
    case portrait
    case portraitUpsideDown
    case landscapeLeft
    case landscapeRight
}

public struct TiltSample: Equatable, Sendable {
    public let direction: Direction?
    public let intensity: Double

    public init(direction: Direction?, intensity: Double) {
        self.direction = direction
        self.intensity = intensity
    }
}

/// Pure screen-space tilt mapper for Gravity Shutter.
///
/// CoreMotion reports physical chassis coordinates regardless of crown or screen
/// orientation, so we map raw `(gx, gy)` into screen-space `(+x right, +y down)`.
///
/// Asymmetric thresholds keep downward pitch more sensitive than upward pitch so
/// players can lock `.down` without pitching the watch far enough to trigger
/// watchOS wrist-down sleep.
public struct TiltMapper: Sendable {
    public struct Config: Sendable {
        public var enterRoll: Double = 0.24
        public var exitRoll: Double = 0.16
        public var enterPitchUp: Double = 0.17
        public var exitPitchUp: Double = 0.11
        public var enterPitchDown: Double = 0.13
        public var exitPitchDown: Double = 0.08
        public var axisDominance: Double = 1.15
        public var smoothingAlpha: Double = 0.28

        public init() {}
    }

    public let config: Config
    private var neutralX: Double?
    private var neutralY: Double?
    private var smoothX: Double = 0
    private var smoothY: Double = 0
    private var currentDirection: Direction?

    public init(config: Config = Config()) {
        self.config = config
    }

    public static func screenGravity(gx: Double, gy: Double, crownOnLeft: Bool) -> (x: Double, y: Double) {
        screenGravity(
            gx: gx,
            gy: gy,
            orientation: crownOnLeft ? .portraitUpsideDown : .portrait
        )
    }

    public static func screenGravity(
        gx: Double,
        gy: Double,
        orientation: ScreenTiltOrientation
    ) -> (x: Double, y: Double) {
        switch orientation {
        case .portrait:
            return (gx, -gy)
        case .portraitUpsideDown:
            return (-gx, gy)
        case .landscapeRight:
            return (-gy, -gx)
        case .landscapeLeft:
            return (gy, gx)
        }
    }

    public mutating func resetBaseline() {
        neutralX = nil
        neutralY = nil
        smoothX = 0
        smoothY = 0
        currentDirection = nil
    }

    public mutating func clearLock() {
        currentDirection = nil
    }

    public mutating func update(gx: Double, gy: Double, crownOnLeft: Bool) -> TiltSample {
        update(
            gx: gx,
            gy: gy,
            orientation: crownOnLeft ? .portraitUpsideDown : .portrait
        )
    }

    public mutating func update(
        gx: Double,
        gy: Double,
        orientation: ScreenTiltOrientation
    ) -> TiltSample {
        let screen = Self.screenGravity(gx: gx, gy: gy, orientation: orientation)
        guard let baseX = neutralX, let baseY = neutralY else {
            neutralX = screen.x
            neutralY = screen.y
            smoothX = 0
            smoothY = 0
            currentDirection = nil
            return TiltSample(direction: nil, intensity: 0)
        }

        let rawDX = screen.x - baseX
        let rawDY = screen.y - baseY
        let alpha = config.smoothingAlpha
        smoothX = smoothX * (1 - alpha) + rawDX * alpha
        smoothY = smoothY * (1 - alpha) + rawDY * alpha

        let dx = smoothX
        let dy = smoothY
        let pitchEnter = dy > 0 ? config.enterPitchDown : config.enterPitchUp

        // Hysteresis: keep current direction until tilted clearly back inside exit threshold.
        if let active = currentDirection {
            let stillActive: Bool
            let activeStrength: Double
            switch active {
            case .right:
                stillActive = dx > config.exitRoll && (dx / config.enterRoll) >= (abs(dy) / pitchEnter) * 0.85
                activeStrength = min(1, max(0, dx / (config.enterRoll * 1.8)))
            case .left:
                stillActive = -dx > config.exitRoll && (-dx / config.enterRoll) >= (abs(dy) / pitchEnter) * 0.85
                activeStrength = min(1, max(0, -dx / (config.enterRoll * 1.8)))
            case .down:
                stillActive = dy > config.exitPitchDown && (dy / config.enterPitchDown) >= (abs(dx) / config.enterRoll) * 0.85
                activeStrength = min(1, max(0, dy / (config.enterPitchDown * 1.8)))
            case .up:
                stillActive = -dy > config.exitPitchUp && (-dy / config.enterPitchUp) >= (abs(dx) / config.enterRoll) * 0.85
                activeStrength = min(1, max(0, -dy / (config.enterPitchUp * 1.8)))
            }
            if stillActive {
                return TiltSample(direction: active, intensity: activeStrength)
            }
            currentDirection = nil
        }

        let normX = abs(dx) / config.enterRoll
        let normY = abs(dy) / pitchEnter

        if normX >= 1.0 && normX >= normY * config.axisDominance {
            let dir: Direction = dx > 0 ? .right : .left
            currentDirection = dir
            return TiltSample(direction: dir, intensity: min(1, abs(dx) / (config.enterRoll * 1.8)))
        }

        if normY >= 1.0 && normY >= normX * config.axisDominance {
            let dir: Direction = dy > 0 ? .down : .up
            currentDirection = dir
            return TiltSample(direction: dir, intensity: min(1, abs(dy) / (pitchEnter * 1.8)))
        }

        return TiltSample(direction: nil, intensity: 0)
    }
}

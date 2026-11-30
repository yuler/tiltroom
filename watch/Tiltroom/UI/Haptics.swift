import WatchKit

@MainActor
public enum Haptics {
    public static var isEnabled: Bool = true

    private static func play(_ type: WKHapticType) {
        guard isEnabled else { return }
        WKInterfaceDevice.current().play(type)
    }

    public static func lockDirection() {
        play(.click)
    }

    public static func chargeTriggered() {
        play(.start)
    }

    public static func slideSettle() {
        play(.directionDown)
    }

    public static func keyCollected() {
        play(.directionUp)
    }

    public static func noOp() {
        play(.retry)
    }

    public static func dead() {
        play(.failure)
    }

    public static func won() {
        play(.success)
    }

    public static func recalibrated() {
        play(.start)
    }
}

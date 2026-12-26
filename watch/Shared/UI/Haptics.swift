#if os(watchOS)
import WatchKit
#elseif os(iOS)
import UIKit
#endif

@MainActor
public enum Haptics {
    public static var isEnabled: Bool = true

    public static var isSupportedOnCurrentDevice: Bool {
        #if os(watchOS)
        return true
        #elseif os(iOS)
        return UIDevice.current.userInterfaceIdiom == .phone
        #else
        return false
        #endif
    }

    #if os(watchOS)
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
    #elseif os(iOS)
    private static let selectionGenerator = UISelectionFeedbackGenerator()
    private static let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private static let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private static let rigidImpact = UIImpactFeedbackGenerator(style: .rigid)
    private static let notificationGenerator = UINotificationFeedbackGenerator()

    private static var canPlay: Bool {
        isEnabled && isSupportedOnCurrentDevice
    }

    public static func lockDirection() {
        guard canPlay else { return }
        selectionGenerator.selectionChanged()
    }

    public static func chargeTriggered() {
        guard canPlay else { return }
        mediumImpact.impactOccurred()
    }

    public static func slideSettle() {
        guard canPlay else { return }
        lightImpact.impactOccurred()
    }

    public static func keyCollected() {
        guard canPlay else { return }
        mediumImpact.impactOccurred(intensity: 0.9)
    }

    public static func noOp() {
        guard canPlay else { return }
        rigidImpact.impactOccurred(intensity: 0.65)
    }

    public static func dead() {
        guard canPlay else { return }
        notificationGenerator.notificationOccurred(.error)
    }

    public static func won() {
        guard canPlay else { return }
        notificationGenerator.notificationOccurred(.success)
    }

    public static func recalibrated() {
        guard canPlay else { return }
        lightImpact.impactOccurred()
    }
    #endif
}

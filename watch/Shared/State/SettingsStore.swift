import Combine
import Foundation
#if os(iOS)
import UIKit
#endif

public enum ChargeSpeedPreset: String, Codable, CaseIterable, Identifiable, Equatable, Sendable {
    case fast
    case standard
    case slow

    public var id: String { rawValue }

    public var duration: TimeInterval {
        switch self {
        case .fast:
            return 0.45
        case .standard:
            return 0.65
        case .slow:
            return 0.95
        }
    }

    public var label: String {
        switch self {
        case .fast:
            return String(localized: "快")
        case .standard:
            return String(localized: "标准")
        case .slow:
            return String(localized: "慢")
        }
    }
}

public struct AppSettings: Codable, Equatable, Sendable {
    public var soundEnabled: Bool
    public var hapticsEnabled: Bool
    public var tiltEnabled: Bool
    public var holdToFillEnabled: Bool
    public var chargeSpeed: ChargeSpeedPreset

    public init(
        soundEnabled: Bool = true,
        hapticsEnabled: Bool = true,
        tiltEnabled: Bool = true,
        holdToFillEnabled: Bool = true,
        chargeSpeed: ChargeSpeedPreset = .standard
    ) {
        self.soundEnabled = soundEnabled
        self.hapticsEnabled = hapticsEnabled
        self.tiltEnabled = tiltEnabled
        self.holdToFillEnabled = holdToFillEnabled
        self.chargeSpeed = chargeSpeed
    }

    @MainActor
    public static func defaultForCurrentDevice() -> AppSettings {
        #if os(iOS)
        let isPad = UIDevice.current.userInterfaceIdiom == .pad
        return AppSettings(
            soundEnabled: true,
            hapticsEnabled: !isPad,
            tiltEnabled: !isPad,
            holdToFillEnabled: true,
            chargeSpeed: .standard
        )
        #else
        return AppSettings()
        #endif
    }

    private enum CodingKeys: String, CodingKey {
        case soundEnabled
        case hapticsEnabled
        case tiltEnabled
        case holdToFillEnabled
        case chargeSpeed
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.soundEnabled = try container.decodeIfPresent(Bool.self, forKey: .soundEnabled) ?? true
        self.hapticsEnabled = try container.decodeIfPresent(Bool.self, forKey: .hapticsEnabled) ?? true
        self.tiltEnabled = try container.decodeIfPresent(Bool.self, forKey: .tiltEnabled) ?? true
        self.holdToFillEnabled = try container.decodeIfPresent(Bool.self, forKey: .holdToFillEnabled) ?? true
        self.chargeSpeed = try container.decodeIfPresent(ChargeSpeedPreset.self, forKey: .chargeSpeed) ?? .standard
    }
}

public struct WatchSettingsEnvelope: Codable, Equatable, Sendable {
    public var soundEnabled: Bool
    public var hapticsEnabled: Bool
    public var holdToFillEnabled: Bool
    public var chargeSpeed: ChargeSpeedPreset
    public var updatedAt: TimeInterval

    public init(
        soundEnabled: Bool = true,
        hapticsEnabled: Bool = true,
        holdToFillEnabled: Bool = true,
        chargeSpeed: ChargeSpeedPreset = .standard,
        updatedAt: TimeInterval = 0
    ) {
        self.soundEnabled = soundEnabled
        self.hapticsEnabled = hapticsEnabled
        self.holdToFillEnabled = holdToFillEnabled
        self.chargeSpeed = chargeSpeed
        self.updatedAt = updatedAt
    }

    public init(from appSettings: AppSettings, updatedAt: TimeInterval) {
        self.soundEnabled = appSettings.soundEnabled
        self.hapticsEnabled = appSettings.hapticsEnabled
        self.holdToFillEnabled = appSettings.holdToFillEnabled
        self.chargeSpeed = appSettings.chargeSpeed
        self.updatedAt = updatedAt
    }

    public func applying(to appSettings: AppSettings) -> AppSettings {
        var copy = appSettings
        copy.soundEnabled = soundEnabled
        copy.hapticsEnabled = hapticsEnabled
        copy.holdToFillEnabled = holdToFillEnabled
        copy.chargeSpeed = chargeSpeed
        return copy
    }
}

public final class SettingsStore {
    private let defaults: UserDefaults
    private let key: String

    public init(defaults: UserDefaults = .standard, key: String = "cc.yuler.tiltroom.settings.v1") {
        self.defaults = defaults
        self.key = key
    }

    public func load(defaultValue: AppSettings = AppSettings()) -> AppSettings {
        guard let data = defaults.data(forKey: key),
              let decoded = try? JSONDecoder().decode(AppSettings.self, from: data) else {
            return defaultValue
        }
        return decoded
    }

    public func save(_ settings: AppSettings) {
        guard let data = try? JSONEncoder().encode(settings) else { return }
        defaults.set(data, forKey: key)
    }
}

public final class WatchSettingsStore {
    private let defaults: UserDefaults
    private let key: String

    public init(defaults: UserDefaults = .standard, key: String = "cc.yuler.tiltroom.watchSettings.v1") {
        self.defaults = defaults
        self.key = key
    }

    public func load() -> WatchSettingsEnvelope {
        guard let data = defaults.data(forKey: key),
              let decoded = try? JSONDecoder().decode(WatchSettingsEnvelope.self, from: data) else {
            return WatchSettingsEnvelope()
        }
        return decoded
    }

    public func save(_ envelope: WatchSettingsEnvelope) {
        guard let data = try? JSONEncoder().encode(envelope) else { return }
        defaults.set(data, forKey: key)
    }
}

@MainActor
public final class SettingsController: ObservableObject {
    private let store: SettingsStore
    private var isApplyingRemote = false

    public var onLocalSettingsChanged: ((AppSettings) -> Void)?

    @Published public var settings: AppSettings {
        didSet {
            store.save(settings)
            if !isApplyingRemote && settings != oldValue {
                onLocalSettingsChanged?(settings)
            }
        }
    }

    public init(store: SettingsStore = SettingsStore(), defaultSettings: AppSettings? = nil) {
        self.store = store
        let fallback = defaultSettings ?? AppSettings.defaultForCurrentDevice()
        self.settings = store.load(defaultValue: fallback)
    }

    public func applyRemoteWatchSettings(_ envelope: WatchSettingsEnvelope) {
        let updated = envelope.applying(to: settings)
        guard updated != settings else { return }
        isApplyingRemote = true
        settings = updated
        isApplyingRemote = false
    }
}

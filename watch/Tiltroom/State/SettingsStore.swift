import Combine
import Foundation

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
    public var holdToFillEnabled: Bool
    public var chargeSpeed: ChargeSpeedPreset

    public init(
        soundEnabled: Bool = true,
        hapticsEnabled: Bool = true,
        holdToFillEnabled: Bool = true,
        chargeSpeed: ChargeSpeedPreset = .standard
    ) {
        self.soundEnabled = soundEnabled
        self.hapticsEnabled = hapticsEnabled
        self.holdToFillEnabled = holdToFillEnabled
        self.chargeSpeed = chargeSpeed
    }

    private enum CodingKeys: String, CodingKey {
        case soundEnabled
        case hapticsEnabled
        case holdToFillEnabled
        case chargeSpeed
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.soundEnabled = try container.decodeIfPresent(Bool.self, forKey: .soundEnabled) ?? true
        self.hapticsEnabled = try container.decodeIfPresent(Bool.self, forKey: .hapticsEnabled) ?? true
        self.holdToFillEnabled = try container.decodeIfPresent(Bool.self, forKey: .holdToFillEnabled) ?? true
        self.chargeSpeed = try container.decodeIfPresent(ChargeSpeedPreset.self, forKey: .chargeSpeed) ?? .standard
    }
}

public final class SettingsStore {
    private let defaults: UserDefaults
    private let key: String

    public init(defaults: UserDefaults = .standard, key: String = "cc.yuler.tiltroom.settings.v1") {
        self.defaults = defaults
        self.key = key
    }

    public func load() -> AppSettings {
        guard let data = defaults.data(forKey: key),
              let decoded = try? JSONDecoder().decode(AppSettings.self, from: data) else {
            return AppSettings()
        }
        return decoded
    }

    public func save(_ settings: AppSettings) {
        guard let data = try? JSONEncoder().encode(settings) else { return }
        defaults.set(data, forKey: key)
    }
}

@MainActor
public final class SettingsController: ObservableObject {
    private let store: SettingsStore

    @Published public var settings: AppSettings {
        didSet {
            store.save(settings)
        }
    }

    public init(store: SettingsStore = SettingsStore()) {
        self.store = store
        self.settings = store.load()
    }
}

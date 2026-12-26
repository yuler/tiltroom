import Foundation

public struct LevelChapter: Identifiable, Hashable, Sendable {
    public let id: Int
    public let title: String
    public let startId: Int
    public let endId: Int

    public var localizedTitle: String {
        String(localized: String.LocalizationValue(title))
    }

    public init(id: Int, title: String, startId: Int, endId: Int) {
        self.id = id
        self.title = title
        self.startId = startId
        self.endId = endId
    }
}

/// Level data (`chapters` and `all`) is generated in `LevelCatalog.generated.swift`
/// from `levels/chapters.json` + `levels/ch*.json` via `bun scripts/sync-levels.ts`.
public enum LevelCatalog {}

import Foundation

public struct ProgressSyncSnapshot: Codable, Equatable, Sendable {
    public var resetEpoch: Int
    public var currentLevelIndex: Int
    public var currentLevelUpdatedAt: TimeInterval
    public var bestMovesByLevelId: [Int: Int]

    public init(
        resetEpoch: Int = 0,
        currentLevelIndex: Int = 0,
        currentLevelUpdatedAt: TimeInterval = 0,
        bestMovesByLevelId: [Int: Int] = [:]
    ) {
        self.resetEpoch = resetEpoch
        self.currentLevelIndex = currentLevelIndex
        self.currentLevelUpdatedAt = currentLevelUpdatedAt
        self.bestMovesByLevelId = bestMovesByLevelId
    }

    public init(from progress: LevelProgress) {
        self.resetEpoch = progress.resetEpoch
        self.currentLevelIndex = progress.currentLevelIndex
        self.currentLevelUpdatedAt = progress.currentLevelUpdatedAt
        self.bestMovesByLevelId = progress.bestMovesByLevelId
    }
}

public struct WatchSyncPayload: Codable, Equatable, Sendable {
    public var progress: ProgressSyncSnapshot?
    public var watchSettings: WatchSettingsEnvelope?
    public var replayWatchGuideToken: TimeInterval?

    public init(
        progress: ProgressSyncSnapshot? = nil,
        watchSettings: WatchSettingsEnvelope? = nil,
        replayWatchGuideToken: TimeInterval? = nil
    ) {
        self.progress = progress
        self.watchSettings = watchSettings
        self.replayWatchGuideToken = replayWatchGuideToken
    }
}

public enum SyncEngine {
    /// Deterministic, lossless cross-device progress merge:
    /// - Higher `resetEpoch` wins completely (prevents offline devices from resurrecting reset progress).
    /// - Within the same `resetEpoch`, `bestMovesByLevelId` takes the union with `min` moves per level.
    /// - `currentLevelIndex` uses last-write-wins via `currentLevelUpdatedAt`, clamped to unlocked range.
    /// - `hasCompletedOnboarding` stays local to the current device.
    public static func mergeProgress(
        local: LevelProgress,
        remote: ProgressSyncSnapshot,
        levels: [LevelSpec]
    ) -> LevelProgress {
        guard !levels.isEmpty else { return local }

        if remote.resetEpoch > local.resetEpoch {
            var adopted = LevelProgress(
                currentLevelIndex: remote.currentLevelIndex,
                bestMovesByLevelId: remote.bestMovesByLevelId,
                hasCompletedOnboarding: local.hasCompletedOnboarding,
                resetEpoch: remote.resetEpoch,
                currentLevelUpdatedAt: remote.currentLevelUpdatedAt
            )
            let maxUnlocked = adopted.highestUnlockedIndex(levels: levels)
            adopted.currentLevelIndex = min(max(0, adopted.currentLevelIndex), maxUnlocked)
            return adopted
        }

        if remote.resetEpoch < local.resetEpoch {
            return local
        }

        var mergedBest = local.bestMovesByLevelId
        for (levelId, remoteMoves) in remote.bestMovesByLevelId {
            if let localMoves = mergedBest[levelId] {
                mergedBest[levelId] = min(localMoves, remoteMoves)
            } else {
                mergedBest[levelId] = remoteMoves
            }
        }

        let chosenIndex: Int
        let chosenUpdatedAt: TimeInterval
        if remote.currentLevelUpdatedAt > local.currentLevelUpdatedAt {
            chosenIndex = remote.currentLevelIndex
            chosenUpdatedAt = remote.currentLevelUpdatedAt
        } else {
            chosenIndex = local.currentLevelIndex
            chosenUpdatedAt = local.currentLevelUpdatedAt
        }

        var merged = LevelProgress(
            currentLevelIndex: chosenIndex,
            bestMovesByLevelId: mergedBest,
            hasCompletedOnboarding: local.hasCompletedOnboarding,
            resetEpoch: local.resetEpoch,
            currentLevelUpdatedAt: chosenUpdatedAt
        )
        let maxUnlocked = merged.highestUnlockedIndex(levels: levels)
        merged.currentLevelIndex = min(max(0, merged.currentLevelIndex), maxUnlocked)
        return merged
    }

    public static func mergeWatchSettings(
        local: WatchSettingsEnvelope,
        remote: WatchSettingsEnvelope
    ) -> WatchSettingsEnvelope {
        remote.updatedAt > local.updatedAt ? remote : local
    }
}

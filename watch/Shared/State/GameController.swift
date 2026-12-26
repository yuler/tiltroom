import Foundation
import SwiftUI

@MainActor
public final class GameController: ObservableObject {
    public let levels: [LevelSpec]

    @Published public private(set) var levelIndex: Int = 0
    @Published public private(set) var parsedLevel: ParsedLevel
    @Published public private(set) var state: BoardState
    @Published public private(set) var renderFrame: MoveFrame
    @Published public private(set) var moveCount: Int = 0
    @Published public private(set) var mode: PlayMode = .playing
    @Published public private(set) var isAnimating: Bool = false
    @Published public private(set) var progress: LevelProgress
    @Published public private(set) var statusBanner: String?

    public var onLocalProgressChanged: ((LevelProgress) -> Void)?

    private var history: [BoardState] = []
    private let store: ProgressStore
    private var animationTask: Task<Void, Never>?
    private var bannerTask: Task<Void, Never>?

    public var currentSpec: LevelSpec {
        levels[levelIndex]
    }

    public var canUndo: Bool {
        !isAnimating && !history.isEmpty
    }

    public var hasNextLevel: Bool {
        levelIndex < levels.count - 1
    }

    public var clearedCount: Int {
        progress.bestMovesByLevelId.count
    }

    public var highestUnlockedIndex: Int {
        progress.highestUnlockedIndex(levels: levels)
    }

    public func isLevelUnlocked(index: Int) -> Bool {
        progress.isUnlocked(index: index, levels: levels)
    }

    public var hasCompletedOnboarding: Bool {
        progress.hasCompletedOnboarding
    }

    public init(levels: [LevelSpec] = LevelCatalog.all, store: ProgressStore = ProgressStore()) {
        self.levels = levels
        self.store = store
        let loaded = store.load()
        let maxUnlocked = loaded.highestUnlockedIndex(levels: levels)
        let safeIndex = min(max(0, loaded.currentLevelIndex), maxUnlocked)
        let spec = levels[safeIndex]
        let parsed = PuzzleEngine.parse(grid: spec.grid)

        self.progress = LevelProgress(
            currentLevelIndex: safeIndex,
            bestMovesByLevelId: loaded.bestMovesByLevelId,
            hasCompletedOnboarding: loaded.hasCompletedOnboarding,
            resetEpoch: loaded.resetEpoch,
            currentLevelUpdatedAt: loaded.currentLevelUpdatedAt
        )
        self.levelIndex = safeIndex
        self.parsedLevel = parsed.level
        self.state = parsed.initialState
        self.renderFrame = MoveFrame(
            marble: parsed.initialState.marble,
            hasKey: parsed.initialState.hasKey,
            crates: parsed.initialState.crates,
            marbleFell: false
        )
    }

    public func selectLevel(index: Int, announceTitle: Bool = false) {
        guard isLevelUnlocked(index: index) else { return }
        loadLevelBoard(index: index)

        progress.currentLevelIndex = index
        progress.currentLevelUpdatedAt = Date().timeIntervalSince1970
        persistLocalProgress()

        if announceTitle && !(index == 0 && !progress.hasCompletedOnboarding) {
            let spec = levels[index]
            flashBanner("\(spec.id) · \(spec.localizedName)", durationNanoseconds: 1_400_000_000)
        }
    }

    public func advanceToNextLevel() {
        let nextIndex = hasNextLevel ? levelIndex + 1 : 0
        selectLevel(index: nextIndex, announceTitle: true)
    }

    public func reset() {
        guard isLevelUnlocked(index: levelIndex) else { return }
        loadLevelBoard(index: levelIndex)
    }

    public func undo() {
        guard !history.isEmpty else { return }
        cancelTasks()
        let previous = history.removeLast()
        state = previous
        renderFrame = MoveFrame(
            marble: previous.marble,
            hasKey: previous.hasKey,
            crates: previous.crates,
            marbleFell: false
        )
        moveCount = max(0, moveCount - 1)
        mode = .playing
        isAnimating = false
        statusBanner = nil
        Haptics.lockDirection()
        SoundEffects.play(.undo)
    }

    public func commit(_ direction: Direction) {
        guard !isAnimating, mode == .playing else { return }
        let result = PuzzleEngine.tilt(level: parsedLevel, state: state, direction: direction)

        if !result.didMove {
            Haptics.noOp()
            SoundEffects.play(.blocked)
            flashBanner(String(localized: "无移动"))
            return
        }

        history.append(state)
        moveCount += 1
        isAnimating = true
        statusBanner = nil

        let frames = result.frames.isEmpty
            ? [MoveFrame(marble: result.state.marble, hasKey: result.state.hasKey, crates: result.state.crates, marbleFell: result.dead)]
            : result.frames

        animationTask = Task { @MainActor [weak self] in
            guard let self else { return }
            for frame in frames {
                if Task.isCancelled { return }
                self.renderFrame = frame
                try? await Task.sleep(nanoseconds: 62_000_000)
            }
            if Task.isCancelled { return }

            self.state = result.state
            self.isAnimating = false

            if result.dead {
                self.mode = .dead
                self.statusBanner = String(localized: "进洞了")
                Haptics.dead()
                SoundEffects.play(.fall)
            } else if result.won {
                self.mode = .won
                self.recordClear(moves: self.moveCount)
                Haptics.won()
                SoundEffects.play(.win)
                self.statusBanner = self.hasNextLevel
                    ? String(localized: "过关!")
                    : String(localized: "全部通关!")
            } else {
                if result.didCollectKey {
                    Haptics.keyCollected()
                    SoundEffects.play(.key)
                } else {
                    Haptics.slideSettle()
                    SoundEffects.play(.slide)
                }
            }
        }
    }

    public func showHint(_ message: String) {
        flashBanner(message)
    }

    public func completeOnboarding() {
        guard !progress.hasCompletedOnboarding else { return }
        progress.hasCompletedOnboarding = true
        store.save(progress)
    }

    public func restartOnboarding() {
        progress.hasCompletedOnboarding = false
        selectLevel(index: 0)
    }

    public func resetAllProgress() {
        progress.bestMovesByLevelId = [:]
        progress.currentLevelIndex = 0
        progress.resetEpoch += 1
        progress.currentLevelUpdatedAt = Date().timeIntervalSince1970
        loadLevelBoard(index: 0)
        persistLocalProgress()
    }

    public func applySyncedProgress(_ merged: LevelProgress) {
        let didReset = merged.resetEpoch > progress.resetEpoch
        let didChangeLevel = merged.currentLevelIndex != levelIndex
        progress = merged
        store.save(progress)

        if didReset || didChangeLevel {
            let safeIndex = min(max(0, merged.currentLevelIndex), highestUnlockedIndex)
            loadLevelBoard(index: safeIndex)
        }
    }

    private func loadLevelBoard(index: Int) {
        cancelTasks()
        levelIndex = index
        let parsed = PuzzleEngine.parse(grid: levels[index].grid)
        parsedLevel = parsed.level
        state = parsed.initialState
        renderFrame = MoveFrame(
            marble: parsed.initialState.marble,
            hasKey: parsed.initialState.hasKey,
            crates: parsed.initialState.crates,
            marbleFell: false
        )
        history = []
        moveCount = 0
        mode = .playing
        isAnimating = false
        statusBanner = nil
    }

    private func recordClear(moves: Int) {
        let id = currentSpec.id
        if let existing = progress.bestMovesByLevelId[id] {
            progress.bestMovesByLevelId[id] = min(existing, moves)
        } else {
            progress.bestMovesByLevelId[id] = moves
        }
        progress.currentLevelUpdatedAt = Date().timeIntervalSince1970
        persistLocalProgress()
    }

    private func persistLocalProgress() {
        store.save(progress)
        onLocalProgressChanged?(progress)
    }

    private func flashBanner(_ text: String, durationNanoseconds: UInt64 = 900_000_000) {
        bannerTask?.cancel()
        statusBanner = text
        bannerTask = Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: durationNanoseconds)
            if !Task.isCancelled && self?.statusBanner == text {
                self?.statusBanner = nil
            }
        }
    }

    private func cancelTasks() {
        animationTask?.cancel()
        animationTask = nil
        bannerTask?.cancel()
        bannerTask = nil
    }
}

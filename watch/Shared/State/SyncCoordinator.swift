import Combine
import Foundation

@MainActor
public final class SyncCoordinator: ObservableObject {
    public let cloudSync: CloudKVSSync
    public let watchBridge: WatchConnectivityBridge

    @Published public var watchSettings: WatchSettingsEnvelope
    @Published public private(set) var watchStatus: WatchConnectionStatus = .unsupported
    @Published public private(set) var isWatchPaired: Bool = false

    private let watchSettingsStore: WatchSettingsStore
    private let lastReplayGuideKey = "cc.yuler.tiltroom.lastReplayWatchGuideToken"
    private let sentReplayGuideKey = "cc.yuler.tiltroom.sentReplayWatchGuideToken"
    private let defaults: UserDefaults
    private var cancellables: Set<AnyCancellable> = []
    private var isStarted = false

    private weak var boundGame: GameController?
    private weak var boundSettings: SettingsController?

    public init(
        cloudSync: CloudKVSSync? = nil,
        watchBridge: WatchConnectivityBridge? = nil,
        watchSettingsStore: WatchSettingsStore = WatchSettingsStore(),
        defaults: UserDefaults = .standard
    ) {
        self.cloudSync = cloudSync ?? CloudKVSSync()
        self.watchBridge = watchBridge ?? WatchConnectivityBridge()
        self.watchSettingsStore = watchSettingsStore
        self.defaults = defaults
        self.watchSettings = watchSettingsStore.load()

        self.watchBridge.$isPaired
            .combineLatest(self.watchBridge.$isWatchAppInstalled, self.watchBridge.$isReachable)
            .sink { [weak self] _, _, _ in
                guard let self else { return }
                self.isWatchPaired = self.watchBridge.isPaired
                self.watchStatus = self.watchBridge.status
            }
            .store(in: &cancellables)
    }

    public func bind(game: GameController, settingsController: SettingsController) {
        self.boundGame = game
        self.boundSettings = settingsController

        game.onLocalProgressChanged = { [weak self] progress in
            self?.pushLocalProgress(progress)
        }

        #if os(watchOS)
        settingsController.onLocalSettingsChanged = { [weak self] newSettings in
            self?.pushLocalWatchSettings(newSettings)
        }
        #endif

        cloudSync.onRemoteProgress = { [weak self] snapshot in
            self?.handleRemoteProgress(snapshot, propagateToCloud: false, propagateToWatch: true)
        }

        watchBridge.onReceivePayload = { [weak self] payload in
            self?.handleWatchPayload(payload)
        }

        watchBridge.onActivated = { [weak self] in
            self?.pushInitialStateToWatch()
        }

        guard !isStarted else { return }
        isStarted = true
        cloudSync.start()
        watchBridge.start()
        publishLocalProgressToCloud()
    }

    /// Publish progress that has never been uploaded, and write back a merge when
    /// this device holds records the cloud snapshot does not yet contain.
    private func publishLocalProgressToCloud() {
        guard let game = boundGame else { return }
        if let remote = cloudSync.currentSnapshot() {
            handleRemoteProgress(remote, propagateToCloud: true, propagateToWatch: false)
        } else {
            cloudSync.push(ProgressSyncSnapshot(from: game.progress))
        }
    }

    private var sentReplayGuideToken: TimeInterval? {
        let token = defaults.double(forKey: sentReplayGuideKey)
        return token > 0 ? token : nil
    }

    private func makeWatchPayload(
        progress: ProgressSyncSnapshot?,
        watchSettings settings: WatchSettingsEnvelope?
    ) -> WatchSyncPayload {
        WatchSyncPayload(
            progress: progress,
            watchSettings: settings,
            replayWatchGuideToken: sentReplayGuideToken
        )
    }

    // MARK: - iPhone Companion -> Watch Controls

    public func updateRemoteWatchSettings(_ mutate: (inout WatchSettingsEnvelope) -> Void) {
        var updated = watchSettings
        mutate(&updated)
        updated.updatedAt = Date().timeIntervalSince1970
        watchSettings = updated
        watchSettingsStore.save(updated)

        let payload = makeWatchPayload(
            progress: boundGame.map { ProgressSyncSnapshot(from: $0.progress) },
            watchSettings: updated
        )
        watchBridge.send(payload)
    }

    public func sendReplayWatchGuide() {
        let token = Date().timeIntervalSince1970
        defaults.set(token, forKey: sentReplayGuideKey)
        let payload = makeWatchPayload(
            progress: boundGame.map { ProgressSyncSnapshot(from: $0.progress) },
            watchSettings: watchSettings.updatedAt > 0 ? watchSettings : nil
        )
        watchBridge.send(payload)
    }

    // MARK: - Outbound Sync

    private func pushLocalProgress(_ progress: LevelProgress) {
        let snapshot = ProgressSyncSnapshot(from: progress)
        cloudSync.push(snapshot)

        let payload = makeWatchPayload(
            progress: snapshot,
            watchSettings: watchSettings.updatedAt > 0 ? watchSettings : nil
        )
        watchBridge.send(payload)
    }

    private func pushLocalWatchSettings(_ settings: AppSettings) {
        let envelope = WatchSettingsEnvelope(from: settings, updatedAt: Date().timeIntervalSince1970)
        watchSettings = envelope
        watchSettingsStore.save(envelope)

        let payload = makeWatchPayload(
            progress: boundGame.map { ProgressSyncSnapshot(from: $0.progress) },
            watchSettings: envelope
        )
        watchBridge.send(payload)
    }

    private func pushInitialStateToWatch() {
        guard let game = boundGame else { return }
        let snapshot = ProgressSyncSnapshot(from: game.progress)
        #if os(watchOS)
        if let settings = boundSettings?.settings, watchSettings.updatedAt == 0 {
            let envelope = WatchSettingsEnvelope(from: settings, updatedAt: 1)
            watchSettings = envelope
            watchSettingsStore.save(envelope)
        }
        #endif
        let payload = makeWatchPayload(
            progress: snapshot,
            watchSettings: watchSettings.updatedAt > 0 ? watchSettings : nil
        )
        watchBridge.send(payload)
    }

    // MARK: - Inbound Sync

    private func handleWatchPayload(_ payload: WatchSyncPayload) {
        if let progress = payload.progress {
            handleRemoteProgress(progress, propagateToCloud: true, propagateToWatch: false)
        }

        if let incomingSettings = payload.watchSettings {
            let merged = SyncEngine.mergeWatchSettings(local: watchSettings, remote: incomingSettings)
            if merged != watchSettings {
                watchSettings = merged
                watchSettingsStore.save(merged)
                #if os(watchOS)
                boundSettings?.applyRemoteWatchSettings(merged)
                #endif
            }
        }

        #if os(watchOS)
        if let token = payload.replayWatchGuideToken {
            let lastHandled = defaults.double(forKey: lastReplayGuideKey)
            if token > lastHandled {
                defaults.set(token, forKey: lastReplayGuideKey)
                boundGame?.restartOnboarding()
            }
        }
        #endif
    }

    private func handleRemoteProgress(
        _ remote: ProgressSyncSnapshot,
        propagateToCloud: Bool,
        propagateToWatch: Bool
    ) {
        guard let game = boundGame else { return }
        let merged = SyncEngine.mergeProgress(
            local: game.progress,
            remote: remote,
            levels: game.levels
        )
        if merged != game.progress {
            game.applySyncedProgress(merged)
        }

        let mergedSnapshot = ProgressSyncSnapshot(from: merged)
        // Write the merge back whenever iCloud is missing part of it, including when
        // the incoming snapshot itself came from iCloud. Otherwise a union computed
        // here stays on this device until the next local change.
        if propagateToCloud || mergedSnapshot != remote {
            cloudSync.push(mergedSnapshot)
        }
        if propagateToWatch {
            watchBridge.send(
                makeWatchPayload(
                    progress: mergedSnapshot,
                    watchSettings: watchSettings.updatedAt > 0 ? watchSettings : nil
                )
            )
        }
    }
}

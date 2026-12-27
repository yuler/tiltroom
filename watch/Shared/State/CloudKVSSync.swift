import Foundation

@MainActor
public final class CloudKVSSync {
    private let store: NSUbiquitousKeyValueStore
    private let progressKey = "cc.yuler.tiltroom.sync.progress.v1"
    private var observer: NSObjectProtocol?

    public var onRemoteProgress: ((ProgressSyncSnapshot) -> Void)?

    public init(store: NSUbiquitousKeyValueStore = .default) {
        self.store = store
    }

    deinit {
        if let observer {
            NotificationCenter.default.removeObserver(observer)
        }
    }

    public func start() {
        guard observer == nil else { return }
        observer = NotificationCenter.default.addObserver(
            forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification,
            object: store,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor [weak self] in
                self?.pullLatest()
            }
        }
        store.synchronize()
        pullLatest()
    }

    public func currentSnapshot() -> ProgressSyncSnapshot? {
        guard let data = store.data(forKey: progressKey) else { return nil }
        return try? JSONDecoder().decode(ProgressSyncSnapshot.self, from: data)
    }

    public func pullLatest() {
        guard let data = store.data(forKey: progressKey),
              let snapshot = try? JSONDecoder().decode(ProgressSyncSnapshot.self, from: data) else {
            return
        }
        onRemoteProgress?(snapshot)
    }

    public func push(_ snapshot: ProgressSyncSnapshot) {
        guard let data = try? JSONEncoder().encode(snapshot) else { return }
        store.set(data, forKey: progressKey)
        store.synchronize()
    }
}

import Combine
import Foundation
#if os(iOS)
import UIKit
#endif
#if canImport(WatchConnectivity)
import WatchConnectivity
#endif

public enum WatchConnectionStatus: Equatable, Sendable {
    case unsupported
    case notPaired
    case appNotInstalled
    case standby
    case connected

    public var label: String {
        switch self {
        case .unsupported, .notPaired:
            return String(localized: "未配对")
        case .appNotInstalled:
            return String(localized: "手表端未安装")
        case .standby:
            return String(localized: "后台待同步")
        case .connected:
            return String(localized: "已连接")
        }
    }
}

@MainActor
public final class WatchConnectivityBridge: NSObject, ObservableObject {
    @Published public private(set) var isPaired: Bool = false
    @Published public private(set) var isWatchAppInstalled: Bool = false
    @Published public private(set) var isReachable: Bool = false

    public var onReceivePayload: ((WatchSyncPayload) -> Void)?
    public var onActivated: (() -> Void)?

    private let payloadKey = "payload"
    private var isStarted = false

    public var status: WatchConnectionStatus {
        #if os(iOS)
        guard UIDevice.current.userInterfaceIdiom == .phone else { return .unsupported }
        guard isPaired else { return .notPaired }
        guard isWatchAppInstalled else { return .appNotInstalled }
        return isReachable ? .connected : .standby
        #elseif os(watchOS)
        return isReachable ? .connected : .standby
        #else
        return .unsupported
        #endif
    }

    public func start() {
        guard !isStarted else { return }
        isStarted = true

        #if canImport(WatchConnectivity)
        #if os(iOS)
        guard UIDevice.current.userInterfaceIdiom == .phone else { return }
        #endif
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        session.delegate = self
        session.activate()
        refreshState(from: session)
        #endif
    }

    public func send(_ payload: WatchSyncPayload) {
        #if canImport(WatchConnectivity)
        #if os(iOS)
        guard UIDevice.current.userInterfaceIdiom == .phone else { return }
        #endif
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        guard session.activationState == .activated else { return }
        #if os(iOS)
        guard session.isPaired, session.isWatchAppInstalled else { return }
        #endif
        guard let data = try? JSONEncoder().encode(payload) else { return }
        let message: [String: Any] = [payloadKey: data]

        try? session.updateApplicationContext(message)
        if session.isReachable {
            session.sendMessage(message, replyHandler: nil, errorHandler: nil)
        }
        #endif
    }

    #if canImport(WatchConnectivity)
    private func refreshState(from session: WCSession) {
        #if os(iOS)
        isPaired = session.isPaired
        isWatchAppInstalled = session.isWatchAppInstalled
        #else
        isPaired = true
        isWatchAppInstalled = true
        #endif
        isReachable = session.isReachable
    }

    private func handleIncomingDictionary(_ dict: [String: Any]) {
        guard let data = dict[payloadKey] as? Data,
              let payload = try? JSONDecoder().decode(WatchSyncPayload.self, from: data) else {
            return
        }
        onReceivePayload?(payload)
    }
    #endif
}

#if canImport(WatchConnectivity)
extension WatchConnectivityBridge: WCSessionDelegate {
    nonisolated public func session(
        _ session: WCSession,
        activationDidCompleteWith activationState: WCSessionActivationState,
        error: Error?
    ) {
        let context = session.receivedApplicationContext
        Task { @MainActor [weak self] in
            guard let self else { return }
            self.refreshState(from: session)
            if !context.isEmpty {
                self.handleIncomingDictionary(context)
            }
            if activationState == .activated {
                self.onActivated?()
            }
        }
    }

    nonisolated public func sessionReachabilityDidChange(_ session: WCSession) {
        Task { @MainActor [weak self] in
            self?.refreshState(from: session)
        }
    }

    #if os(iOS)
    nonisolated public func sessionDidBecomeInactive(_ session: WCSession) {}

    nonisolated public func sessionDidDeactivate(_ session: WCSession) {
        session.activate()
    }

    nonisolated public func sessionWatchStateDidChange(_ session: WCSession) {
        Task { @MainActor [weak self] in
            self?.refreshState(from: session)
        }
    }
    #endif

    nonisolated public func session(
        _ session: WCSession,
        didReceiveApplicationContext applicationContext: [String: Any]
    ) {
        Task { @MainActor [weak self] in
            self?.handleIncomingDictionary(applicationContext)
        }
    }

    nonisolated public func session(
        _ session: WCSession,
        didReceiveMessage message: [String: Any]
    ) {
        Task { @MainActor [weak self] in
            self?.handleIncomingDictionary(message)
        }
    }
}
#endif

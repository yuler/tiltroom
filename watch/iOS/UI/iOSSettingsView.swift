import SwiftUI
import UIKit

public struct iOSSettingsView: View {
    @ObservedObject public var settingsController: SettingsController
    @ObservedObject public var syncCoordinator: SyncCoordinator
    public let onRecalibrate: () -> Void
    public let onReplayGuide: () -> Void
    public let onResetProgress: () -> Void
    public let onClose: () -> Void

    @State private var showingResetConfirmation = false
    @State private var watchGuideSent = false

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)

    public init(
        settingsController: SettingsController,
        syncCoordinator: SyncCoordinator,
        onRecalibrate: @escaping () -> Void,
        onReplayGuide: @escaping () -> Void,
        onResetProgress: @escaping () -> Void,
        onClose: @escaping () -> Void
    ) {
        self.settingsController = settingsController
        self.syncCoordinator = syncCoordinator
        self.onRecalibrate = onRecalibrate
        self.onReplayGuide = onReplayGuide
        self.onResetProgress = onResetProgress
        self.onClose = onClose
    }

    private var shouldShowWatchSection: Bool {
        UIDevice.current.userInterfaceIdiom == .phone && syncCoordinator.isWatchPaired
    }

    public var body: some View {
        List {
            Section("本机设置") {
                Toggle("音效", isOn: $settingsController.settings.soundEnabled)

                if Haptics.isSupportedOnCurrentDevice {
                    Toggle("触感反馈", isOn: $settingsController.settings.hapticsEnabled)
                }

                Toggle("倾斜瞄准", isOn: $settingsController.settings.tiltEnabled)

                if settingsController.settings.tiltEnabled {
                    Toggle("重力蓄力", isOn: $settingsController.settings.holdToFillEnabled)

                    if settingsController.settings.holdToFillEnabled {
                        Picker("蓄力速度", selection: $settingsController.settings.chargeSpeed) {
                            ForEach(ChargeSpeedPreset.allCases) { preset in
                                Text(preset.label).tag(preset)
                            }
                        }
                    }
                }
            }

            if shouldShowWatchSection {
                Section {
                    HStack {
                        Text("连接状态")
                        Spacer()
                        HStack(spacing: 6) {
                            Circle()
                                .fill(statusColor(syncCoordinator.watchStatus))
                                .frame(width: 8, height: 8)
                            Text(syncCoordinator.watchStatus.label)
                                .foregroundStyle(.secondary)
                        }
                    }

                    Toggle(
                        "音效",
                        isOn: Binding(
                            get: { syncCoordinator.watchSettings.soundEnabled },
                            set: { value in
                                syncCoordinator.updateRemoteWatchSettings { $0.soundEnabled = value }
                            }
                        )
                    )

                    Toggle(
                        "触感反馈",
                        isOn: Binding(
                            get: { syncCoordinator.watchSettings.hapticsEnabled },
                            set: { value in
                                syncCoordinator.updateRemoteWatchSettings { $0.hapticsEnabled = value }
                            }
                        )
                    )

                    Toggle(
                        "重力蓄力",
                        isOn: Binding(
                            get: { syncCoordinator.watchSettings.holdToFillEnabled },
                            set: { value in
                                syncCoordinator.updateRemoteWatchSettings { $0.holdToFillEnabled = value }
                            }
                        )
                    )

                    if syncCoordinator.watchSettings.holdToFillEnabled {
                        Picker(
                            "蓄力速度",
                            selection: Binding(
                                get: { syncCoordinator.watchSettings.chargeSpeed },
                                set: { value in
                                    syncCoordinator.updateRemoteWatchSettings { $0.chargeSpeed = value }
                                }
                            )
                        ) {
                            ForEach(ChargeSpeedPreset.allCases) { preset in
                                Text(preset.label).tag(preset)
                            }
                        }
                    }

                    Button {
                        syncCoordinator.sendReplayWatchGuide()
                        watchGuideSent = true
                    } label: {
                        HStack {
                            Text("重看手表引导")
                            Spacer()
                            if watchGuideSent {
                                Text("已发送")
                                    .font(.footnote)
                                    .foregroundStyle(gold)
                            }
                        }
                    }
                } header: {
                    Text("Apple Watch")
                } footer: {
                    Text("在手表「设置 → 显示与亮度 → 唤醒时长」选 70 秒，可减少纯倾腕时自动息屏")
                }
            }

            Section {
                if settingsController.settings.tiltEnabled {
                    Button("校准倾斜零点") {
                        onRecalibrate()
                    }
                }

                Button("重看引导") {
                    onReplayGuide()
                }

                Button("重置进度", role: .destructive) {
                    showingResetConfirmation = true
                }
            }
        }
        .tint(gold)
        .navigationTitle("设置")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("完成") {
                    onClose()
                }
            }
        }
        .confirmationDialog(
            "重置全部进度？",
            isPresented: $showingResetConfirmation,
            titleVisibility: .visible
        ) {
            Button("重置进度", role: .destructive) {
                onResetProgress()
            }
            Button("取消", role: .cancel) {}
        } message: {
            Text("将清除所有同步设备的关卡记录并回到第 1 关")
        }
    }

    private func statusColor(_ status: WatchConnectionStatus) -> Color {
        switch status {
        case .connected:
            return .green
        case .standby:
            return gold
        case .appNotInstalled:
            return .orange
        case .unsupported, .notPaired:
            return .secondary
        }
    }
}

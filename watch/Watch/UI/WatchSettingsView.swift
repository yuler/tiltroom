import SwiftUI

public struct SettingsView: View {
    @ObservedObject public var settingsController: SettingsController
    public let onRecalibrate: () -> Void
    public let onReplayGuide: () -> Void
    public let onResetProgress: () -> Void

    @State private var showingResetConfirmation = false

    public init(
        settingsController: SettingsController,
        onRecalibrate: @escaping () -> Void = {},
        onReplayGuide: @escaping () -> Void,
        onResetProgress: @escaping () -> Void
    ) {
        self.settingsController = settingsController
        self.onRecalibrate = onRecalibrate
        self.onReplayGuide = onReplayGuide
        self.onResetProgress = onResetProgress
    }

    public var body: some View {
        List {
            Section {
                Toggle("音效", isOn: $settingsController.settings.soundEnabled)
                Toggle("触感反馈", isOn: $settingsController.settings.hapticsEnabled)
            }

            Section {
                Toggle("重力蓄力", isOn: $settingsController.settings.holdToFillEnabled)

                if settingsController.settings.holdToFillEnabled {
                    Picker("蓄力速度", selection: $settingsController.settings.chargeSpeed) {
                        ForEach(ChargeSpeedPreset.allCases) { preset in
                            Text(preset.label).tag(preset)
                        }
                    }
                }
            } footer: {
                Text("在手表「设置 → 显示与亮度 → 唤醒时长」选 70 秒，可减少纯倾腕时自动息屏")
            }

            Section {
                Button("校准倾斜零点") {
                    onRecalibrate()
                }

                Button("重看引导") {
                    onReplayGuide()
                }

                Button("重置进度", role: .destructive) {
                    showingResetConfirmation = true
                }
            }
        }
        .navigationTitle("设置")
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
}

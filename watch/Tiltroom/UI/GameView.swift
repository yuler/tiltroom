import SwiftUI

public struct GameView: View {
    private struct KeepAwakeTaskKey: Equatable {
        let enabled: Bool
        let token: Int
    }

    @StateObject private var game = GameController()
    @StateObject private var sensor = TiltShutterSensor()
    @StateObject private var settingsController = SettingsController()
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.isLuminanceReduced) private var isLuminanceReduced

    @State private var showingLevels = false
    @State private var showingSettings = false
    @State private var showingSplash = true
    @State private var wakePolicy = ScreenWakePolicy()
    @State private var showingKeepAwakeNudge = false
    @State private var touchActivityToken = 0

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    private let bg = Color(red: 0.078, green: 0.067, blue: 0.055)

    public init() {}

    private var shouldShowOnboarding: Bool {
        !showingSplash
            && !isLuminanceReduced
            && !game.hasCompletedOnboarding
            && game.levelIndex == 0
            && game.mode == .playing
            && game.moveCount == 0
    }

    private var shouldMonitorKeepAwake: Bool {
        settingsController.settings.holdToFillEnabled
            && sensor.isAvailable
            && game.mode == .playing
            && !showingSplash
            && !showingLevels
            && !showingSettings
            && !isLuminanceReduced
    }

    public var body: some View {
        ZStack {
            NavigationStack {
                VStack(spacing: 0) {
                    boardArea
                    footerBar
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(bg.ignoresSafeArea())
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarLeading) {
                        topBarControls
                    }
                }
            }

            if showingSplash {
                SplashOverlayView {
                    showingSplash = false
                    syncSensorState()
                }
                .transition(.opacity)
                .zIndex(1)
            }
        }
        .sheet(isPresented: $showingLevels) {
            LevelPickerView(
                levels: game.levels,
                currentIndex: game.levelIndex,
                highestUnlockedIndex: game.highestUnlockedIndex,
                bestMovesByLevelId: game.progress.bestMovesByLevelId,
                onSelect: { idx in
                    showingLevels = false
                    recordTouchActivity()
                    game.selectLevel(index: idx, announceTitle: true)
                    sensor.recalibrate()
                }
            )
        }
        .sheet(isPresented: $showingSettings) {
            NavigationStack {
                SettingsView(
                    settingsController: settingsController,
                    onRecalibrate: {
                        showingSettings = false
                        recordTouchActivity()
                        sensor.recalibrate()
                        Haptics.recalibrated()
                        game.showHint(String(localized: "已归零"))
                    },
                    onReplayGuide: {
                        showingSettings = false
                        recordTouchActivity()
                        game.restartOnboarding()
                        sensor.recalibrate()
                    },
                    onResetProgress: {
                        showingSettings = false
                        recordTouchActivity()
                        game.resetAllProgress()
                        sensor.recalibrate()
                        game.showHint(String(localized: "进度已重置"))
                    }
                )
            }
        }
        .onAppear {
            applySettings(settingsController.settings)
            sensor.onDirectionLocked = { _ in
                if game.mode == .playing && !game.isAnimating {
                    Haptics.lockDirection()
                    SoundEffects.play(.aim)
                }
            }
            sensor.onChargeTriggered = { dir in
                guard !wakePolicy.isWakeTapGuarded() else { return }
                Haptics.chargeTriggered()
                game.commit(dir)
            }
            syncSensorState()
        }
        .onDisappear {
            sensor.stop()
        }
        .onChange(of: settingsController.settings) { _, newSettings in
            applySettings(newSettings)
        }
        .onChange(of: scenePhase) { _, _ in
            syncSensorState()
        }
        .onChange(of: isLuminanceReduced) { _, _ in
            syncSensorState()
        }
        .onChange(of: game.mode) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: game.isAnimating) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: showingLevels) { _, isPresented in
            if !isPresented {
                recordTouchActivity()
            }
            syncChargingAllowed()
        }
        .onChange(of: showingSettings) { _, isPresented in
            if !isPresented {
                recordTouchActivity()
            }
            syncChargingAllowed()
        }
        .onChange(of: showingSplash) { _, _ in
            syncChargingAllowed()
        }
        .task(id: KeepAwakeTaskKey(enabled: shouldMonitorKeepAwake, token: touchActivityToken)) {
            guard shouldMonitorKeepAwake else {
                showingKeepAwakeNudge = false
                return
            }
            showingKeepAwakeNudge = false
            let delay = UInt64(max(0, wakePolicy.keepAwakeNudgeThreshold) * 1_000_000_000)
            try? await Task.sleep(nanoseconds: delay)
            guard !Task.isCancelled, shouldMonitorKeepAwake else { return }
            if wakePolicy.shouldShowKeepAwakeNudge() {
                showingKeepAwakeNudge = true
            }
        }
        .onChange(of: game.moveCount) { _, newCount in
            if newCount > 0 && !game.hasCompletedOnboarding {
                game.completeOnboarding()
                game.showHint(String(localized: "上手了! 也可滑动棋盘"))
            }
        }
    }

    private var topBarControls: some View {
        HStack(spacing: 4) {
            Button {
                recordTouchActivity()
                showingSettings = true
            } label: {
                Image(systemName: "gearshape.fill")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.9))
                    .frame(width: 24, height: 24)
                    .background(Color.white.opacity(0.14), in: Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("设置")

            Button {
                recordTouchActivity()
                showingLevels = true
            } label: {
                HStack(spacing: 3) {
                    Text("\(game.currentSpec.id)")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .foregroundStyle(gold)

                    Text("·")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.45))

                    Text("\(game.moveCount)/\(game.currentSpec.par)")
                        .font(.system(size: 11, weight: .semibold, design: .monospaced))
                        .foregroundStyle(game.moveCount <= game.currentSpec.par ? gold : .secondary)
                }
                .lineLimit(1)
                .minimumScaleFactor(0.85)
                .fixedSize(horizontal: true, vertical: false)
                .padding(.horizontal, 8)
                .frame(height: 24)
                .background(Color.white.opacity(0.12), in: Capsule())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("关卡")
        }
        .opacity(isLuminanceReduced ? 0.5 : 1.0)
    }

    private var boardArea: some View {
        ZStack {
            BoardCanvasView(
                level: game.parsedLevel,
                frame: game.renderFrame,
                lockedDirection: sensor.lockedDirection,
                tiltIntensity: sensor.tiltIntensity,
                chargeProgress: sensor.chargeProgress,
                isDimmed: isLuminanceReduced
            )
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onEnded { value in
                        handleBoardGesture(translation: value.translation)
                    }
            )

            if shouldShowOnboarding {
                OnboardingOverlayView(
                    lockedDirection: sensor.lockedDirection,
                    sensorAvailable: sensor.isAvailable
                )
            }

            if let banner = game.statusBanner, !isLuminanceReduced {
                Text(banner)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Color(red: 0.10, green: 0.08, blue: 0.05))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(gold.opacity(0.94), in: Capsule())
                    .allowsHitTesting(false)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .ignoresSafeArea(edges: .horizontal)
    }

    private var footerBar: some View {
        HStack(spacing: 5) {
            Button {
                recordTouchActivity()
                game.undo()
            } label: {
                Image(systemName: "arrow.uturn.backward")
                    .font(.system(size: 12, weight: .semibold))
                    .frame(width: 28, height: 23)
                    .background(Color.white.opacity(game.canUndo ? 0.14 : 0.05), in: Capsule())
                    .foregroundStyle(game.canUndo ? .white : .white.opacity(0.3))
            }
            .buttonStyle(.plain)
            .disabled(!game.canUndo)

            primaryShutterButton

            Button {
                recordTouchActivity()
                game.reset()
                sensor.recalibrate()
                Haptics.lockDirection()
            } label: {
                Image(systemName: "arrow.counterclockwise")
                    .font(.system(size: 12, weight: .semibold))
                    .frame(width: 28, height: 23)
                    .background(Color.white.opacity(0.14), in: Capsule())
                    .foregroundStyle(.white)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 6)
        .padding(.top, 1)
        .padding(.bottom, 1)
        .opacity(isLuminanceReduced ? 0.45 : 1.0)
    }

    @ViewBuilder
    private var primaryShutterButton: some View {
        if game.mode == .won {
            Button {
                advanceAfterWin()
            } label: {
                Text(game.hasNextLevel ? String(localized: "下一关") : String(localized: "再玩一遍"))
                    .font(.system(size: 12, weight: .bold))
                    .frame(maxWidth: .infinity, minHeight: 23)
                    .background(gold, in: Capsule())
                    .foregroundStyle(Color(red: 0.10, green: 0.08, blue: 0.05))
            }
            .buttonStyle(.plain)
            .tiltroomPrimaryHandGesture()
        } else if game.mode == .dead {
            Button {
                recordTouchActivity()
                game.undo()
            } label: {
                Text("退一步")
                    .font(.system(size: 12, weight: .bold))
                    .frame(maxWidth: .infinity, minHeight: 23)
                    .background(gold, in: Capsule())
                    .foregroundStyle(Color(red: 0.10, green: 0.08, blue: 0.05))
            }
            .buttonStyle(.plain)
            .tiltroomPrimaryHandGesture()
        } else if let dir = sensor.lockedDirection, game.mode == .playing {
            let progress = sensor.isHoldToFillEnabled
                ? min(1, max(0, sensor.chargeProgress))
                : 1.0
            let title = "\(dir.arrowSymbol) \(String(localized: "落下"))"
            Button {
                recordTouchActivity()
                fireShutter()
            } label: {
                ZStack {
                    Text(title)
                        .font(.system(size: 12, weight: .bold))
                        .frame(maxWidth: .infinity, minHeight: 23)
                        .background(gold.opacity(0.24))
                        .foregroundStyle(Color(red: 0.98, green: 0.92, blue: 0.78))

                    Text(title)
                        .font(.system(size: 12, weight: .bold))
                        .frame(maxWidth: .infinity, minHeight: 23)
                        .background(gold)
                        .foregroundStyle(Color(red: 0.10, green: 0.08, blue: 0.05))
                        .mask(alignment: .leading) {
                            GeometryReader { geo in
                                Rectangle()
                                    .frame(width: geo.size.width * CGFloat(progress), height: geo.size.height)
                            }
                        }
                }
                .clipShape(Capsule())
                .overlay(
                    Capsule()
                        .stroke(gold.opacity(0.45), lineWidth: 1)
                )
            }
            .buttonStyle(.plain)
            .tiltroomPrimaryHandGesture()
        } else if showingKeepAwakeNudge {
            Button {
                recordTouchActivity()
                Haptics.lockDirection()
            } label: {
                Text("点一下防息屏")
                    .font(.system(size: 11, weight: .semibold))
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                    .padding(.horizontal, 6)
                    .frame(maxWidth: .infinity, minHeight: 23)
                    .background(gold.opacity(0.18), in: Capsule())
                    .overlay(
                        Capsule()
                            .stroke(gold.opacity(0.55), lineWidth: 1)
                    )
                    .foregroundStyle(gold)
            }
            .buttonStyle(.plain)
        } else {
            Button {
                recordTouchActivity()
                sensor.recalibrate()
                Haptics.recalibrated()
                game.showHint(String(localized: "已归零"))
            } label: {
                Text(sensor.isAvailable ? String(localized: "倾腕/滑动") : String(localized: "滑动棋盘"))
                    .font(.system(size: 11, weight: .medium))
                    .frame(maxWidth: .infinity, minHeight: 23)
                    .background(Color.white.opacity(0.08), in: Capsule())
                    .foregroundStyle(.white.opacity(0.72))
            }
            .buttonStyle(.plain)
        }
    }

    private func handleBoardGesture(translation: CGSize) {
        recordTouchActivity()

        let dx = translation.width
        let dy = translation.height
        let distance = hypot(dx, dy)

        if distance >= 24 {
            guard game.mode == .playing else { return }
            let dir: Direction
            if abs(dx) >= abs(dy) {
                dir = dx > 0 ? .right : .left
            } else {
                dir = dy > 0 ? .down : .up
            }
            sensor.markShutterFired()
            game.commit(dir)
            return
        }

        if wakePolicy.isWakeTapGuarded() {
            return
        }

        if game.mode == .won {
            advanceAfterWin()
            return
        }

        if game.mode == .dead {
            game.undo()
            return
        }

        fireShutter()
    }

    private func advanceAfterWin() {
        if wakePolicy.isWakeTapGuarded() {
            return
        }
        recordTouchActivity()
        game.advanceToNextLevel()
        sensor.recalibrate()
    }

    private func recordTouchActivity() {
        wakePolicy.markTouchActivity()
        touchActivityToken &+= 1
        if showingKeepAwakeNudge {
            showingKeepAwakeNudge = false
        }
    }

    private func fireShutter() {
        if wakePolicy.isWakeTapGuarded() {
            return
        }
        if let dir = sensor.directionForShutter() {
            sensor.markShutterFired()
            game.commit(dir)
        } else {
            Haptics.noOp()
            SoundEffects.play(.blocked)
            game.showHint(sensor.isAvailable ? String(localized: "先倾腕瞄准") : String(localized: "请滑动棋盘"))
        }
    }

    private func applySettings(_ settings: AppSettings) {
        SoundEffects.isEnabled = settings.soundEnabled
        Haptics.isEnabled = settings.hapticsEnabled
        sensor.isHoldToFillEnabled = settings.holdToFillEnabled
        sensor.chargeDuration = settings.chargeSpeed.duration
    }

    private func syncSensorState() {
        syncChargingAllowed()
        if scenePhase == .active && !isLuminanceReduced && !showingSplash {
            let shouldRecalibrate = wakePolicy.markResumed()
            touchActivityToken &+= 1
            showingKeepAwakeNudge = false
            sensor.start(recalibrate: shouldRecalibrate)
        } else {
            if !showingSplash {
                wakePolicy.markPaused(isBackground: scenePhase == .background)
            }
            showingKeepAwakeNudge = false
            sensor.stop()
        }
    }

    private func syncChargingAllowed() {
        sensor.isChargingAllowed = game.mode == .playing
            && !game.isAnimating
            && !showingLevels
            && !showingSettings
            && !showingSplash
            && !isLuminanceReduced
    }
}

private extension View {
    @ViewBuilder
    func tiltroomPrimaryHandGesture() -> some View {
        if #available(watchOS 11.0, *) {
            self.handGestureShortcut(.primaryAction)
        } else {
            self
        }
    }
}

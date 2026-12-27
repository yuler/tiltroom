import SwiftUI
import UIKit

public struct iOSGameView: View {
    @StateObject private var game = GameController()
    @StateObject private var sensor = TiltShutterSensor()
    @StateObject private var settingsController = SettingsController()
    @StateObject private var syncCoordinator = SyncCoordinator()
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass

    @State private var showingLevels = false
    @State private var showingSettings = false
    @State private var showingSplash = true

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    private let bg = Color(red: 0.078, green: 0.067, blue: 0.055)
    private let darkInk = Color(red: 0.10, green: 0.08, blue: 0.05)

    public init() {}

    private var isPad: Bool {
        UIDevice.current.userInterfaceIdiom == .pad
    }

    private var isTiltActive: Bool {
        settingsController.settings.tiltEnabled && sensor.isAvailable
    }

    private var shouldShowOnboarding: Bool {
        !showingSplash
            && !game.hasCompletedOnboarding
            && game.levelIndex == 0
            && game.mode == .playing
            && game.moveCount == 0
    }

    public var body: some View {
        ZStack {
            bg.ignoresSafeArea()

            GeometryReader { geo in
                let isRegularWidth = horizontalSizeClass == .regular || geo.size.width >= 600
                let horizontalPad: CGFloat = isRegularWidth ? 32 : 16
                let maxContentWidth: CGFloat = isRegularWidth ? 600 : geo.size.width

                VStack(spacing: isRegularWidth ? 18 : 12) {
                    topBar
                        .frame(maxWidth: maxContentWidth)

                    boardArea(maxBoardSide: min(geo.size.width - horizontalPad * 2, isRegularWidth ? 560 : 460))
                        .frame(maxWidth: .infinity, maxHeight: .infinity)

                    footerBar
                        .frame(maxWidth: maxContentWidth)
                }
                .padding(.horizontal, horizontalPad)
                .padding(.vertical, isRegularWidth ? 20 : 12)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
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
        .focusable()
        .focusEffectDisabled()
        .onKeyPress { keyPress in
            handleKeyPress(keyPress)
        }
        .sheet(isPresented: $showingLevels) {
            LevelPickerView(
                levels: game.levels,
                currentIndex: game.levelIndex,
                highestUnlockedIndex: game.highestUnlockedIndex,
                bestMovesByLevelId: game.progress.bestMovesByLevelId,
                onSelect: { idx in
                    showingLevels = false
                    game.selectLevel(index: idx, announceTitle: true)
                    sensor.recalibrate()
                },
                onClose: {
                    showingLevels = false
                }
            )
            .preferredColorScheme(.dark)
        }
        .sheet(isPresented: $showingSettings) {
            NavigationStack {
                iOSSettingsView(
                    settingsController: settingsController,
                    syncCoordinator: syncCoordinator,
                    onRecalibrate: {
                        showingSettings = false
                        sensor.recalibrate()
                        Haptics.recalibrated()
                        game.showHint(String(localized: "已归零"))
                    },
                    onReplayGuide: {
                        showingSettings = false
                        game.restartOnboarding()
                        sensor.recalibrate()
                    },
                    onResetProgress: {
                        showingSettings = false
                        game.resetAllProgress()
                        sensor.recalibrate()
                        game.showHint(String(localized: "进度已重置"))
                    },
                    onClose: {
                        showingSettings = false
                    }
                )
            }
            .preferredColorScheme(.dark)
        }
        .onAppear {
            syncCoordinator.bind(game: game, settingsController: settingsController)
            applySettings(settingsController.settings)
            sensor.onDirectionLocked = { _ in
                if game.mode == .playing && !game.isAnimating {
                    Haptics.lockDirection()
                    SoundEffects.play(.aim)
                }
            }
            sensor.onChargeTriggered = { dir in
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
            syncSensorState()
        }
        .onChange(of: scenePhase) { _, _ in
            syncSensorState()
        }
        .onChange(of: game.mode) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: game.isAnimating) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: showingLevels) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: showingSettings) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: showingSplash) { _, _ in
            syncChargingAllowed()
        }
        .onChange(of: game.moveCount) { _, newCount in
            if newCount > 0 && !game.hasCompletedOnboarding {
                game.completeOnboarding()
                let hint = isTiltActive
                    ? String(localized: "上手了! 也可滑动棋盘")
                    : String(localized: "上手了!")
                game.showHint(hint)
            }
        }
    }

    private var topBar: some View {
        HStack(spacing: 12) {
            Button {
                showingSettings = true
            } label: {
                Image(systemName: "gearshape.fill")
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.9))
                    .frame(width: 44, height: 44)
                    .background(Color.white.opacity(0.12), in: Circle())
                    .contentShape(Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("设置")

            Spacer(minLength: 8)

            Button {
                showingLevels = true
            } label: {
                HStack(spacing: 8) {
                    Text("\(game.currentSpec.id) · \(game.currentSpec.localizedName)")
                        .font(.system(size: 15, weight: .semibold, design: .rounded))
                        .foregroundStyle(.white.opacity(0.92))
                        .lineLimit(1)

                    Text("·")
                        .foregroundStyle(.white.opacity(0.4))

                    Text("\(game.moveCount)/\(game.currentSpec.par)")
                        .font(.system(size: 14, weight: .semibold, design: .monospaced))
                        .foregroundStyle(game.moveCount <= game.currentSpec.par ? gold : .secondary)

                    Image(systemName: "chevron.down")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.55))
                }
                .padding(.horizontal, 16)
                .frame(height: 44)
                .background(Color.white.opacity(0.10), in: Capsule())
                .contentShape(Capsule())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("关卡")

            Spacer(minLength: 8)

            // Visual balance placeholder matching the Settings button width
            Color.clear
                .frame(width: 44, height: 44)
                .accessibilityHidden(true)
        }
    }

    private func boardArea(maxBoardSide: CGFloat) -> some View {
        ZStack {
            BoardCanvasView(
                level: game.parsedLevel,
                frame: game.renderFrame,
                lockedDirection: isTiltActive ? sensor.lockedDirection : nil,
                tiltIntensity: isTiltActive ? sensor.tiltIntensity : 0,
                chargeProgress: isTiltActive ? sensor.chargeProgress : 0,
                isDimmed: false
            )
            .frame(maxWidth: maxBoardSide, maxHeight: maxBoardSide)
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onEnded { value in
                        handleBoardGesture(translation: value.translation)
                    }
            )

            if shouldShowOnboarding {
                iOSOnboardingOverlayView(
                    lockedDirection: isTiltActive ? sensor.lockedDirection : nil,
                    tiltActive: isTiltActive,
                    isPad: isPad
                )
            }

            if let banner = game.statusBanner {
                Text(banner)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(darkInk)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .background(gold.opacity(0.95), in: Capsule())
                    .shadow(color: .black.opacity(0.35), radius: 8, y: 4)
                    .allowsHitTesting(false)
            }
        }
    }

    private var footerBar: some View {
        HStack(spacing: 12) {
            Button {
                game.undo()
            } label: {
                Image(systemName: "arrow.uturn.backward")
                    .font(.system(size: 18, weight: .semibold))
                    .frame(width: 50, height: 50)
                    .background(Color.white.opacity(game.canUndo ? 0.14 : 0.05), in: Circle())
                    .foregroundStyle(game.canUndo ? .white : .white.opacity(0.3))
                    .contentShape(Circle())
            }
            .buttonStyle(.plain)
            .disabled(!game.canUndo)
            .accessibilityLabel("撤回")

            primaryActionButton

            Button {
                game.reset()
                sensor.recalibrate()
                Haptics.lockDirection()
                SoundEffects.play(.undo)
            } label: {
                Image(systemName: "arrow.counterclockwise")
                    .font(.system(size: 18, weight: .semibold))
                    .frame(width: 50, height: 50)
                    .background(Color.white.opacity(0.14), in: Circle())
                    .foregroundStyle(.white)
                    .contentShape(Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("重置")
        }
    }

    @ViewBuilder
    private var primaryActionButton: some View {
        if game.mode == .won {
            Button {
                advanceAfterWin()
            } label: {
                Text(game.hasNextLevel ? String(localized: "下一关") : String(localized: "再玩一遍"))
                    .font(.system(size: 16, weight: .bold))
                    .frame(maxWidth: .infinity, minHeight: 50)
                    .background(gold, in: Capsule())
                    .foregroundStyle(darkInk)
                    .contentShape(Capsule())
            }
            .buttonStyle(.plain)
        } else if game.mode == .dead {
            Button {
                game.undo()
            } label: {
                Text("退一步")
                    .font(.system(size: 16, weight: .bold))
                    .frame(maxWidth: .infinity, minHeight: 50)
                    .background(gold, in: Capsule())
                    .foregroundStyle(darkInk)
                    .contentShape(Capsule())
            }
            .buttonStyle(.plain)
        } else if isTiltActive, let dir = sensor.lockedDirection, game.mode == .playing {
            let progress = sensor.isHoldToFillEnabled
                ? min(1, max(0, sensor.chargeProgress))
                : 1.0
            let title = "\(dir.arrowSymbol) \(String(localized: "落下"))"
            Button {
                fireShutter()
            } label: {
                ZStack {
                    Text(title)
                        .font(.system(size: 16, weight: .bold))
                        .frame(maxWidth: .infinity, minHeight: 50)
                        .background(gold.opacity(0.24))
                        .foregroundStyle(Color(red: 0.98, green: 0.92, blue: 0.78))

                    Text(title)
                        .font(.system(size: 16, weight: .bold))
                        .frame(maxWidth: .infinity, minHeight: 50)
                        .background(gold)
                        .foregroundStyle(darkInk)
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
                .contentShape(Capsule())
            }
            .buttonStyle(.plain)
        } else if isTiltActive {
            Button {
                sensor.recalibrate()
                Haptics.recalibrated()
                game.showHint(String(localized: "已归零"))
            } label: {
                Text("倾斜/滑动")
                    .font(.system(size: 15, weight: .medium))
                    .frame(maxWidth: .infinity, minHeight: 50)
                    .background(Color.white.opacity(0.08), in: Capsule())
                    .foregroundStyle(.white.opacity(0.75))
                    .contentShape(Capsule())
            }
            .buttonStyle(.plain)
        } else {
            Text(isPad ? String(localized: "滑动或按方向键") : String(localized: "滑动棋盘"))
                .font(.system(size: 15, weight: .medium))
                .frame(maxWidth: .infinity, minHeight: 50)
                .background(Color.white.opacity(0.06), in: Capsule())
                .foregroundStyle(.white.opacity(0.55))
        }
    }

    private func handleBoardGesture(translation: CGSize) {
        let dx = translation.width
        let dy = translation.height
        let distance = hypot(dx, dy)

        if distance >= 28 {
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

        if game.mode == .won {
            advanceAfterWin()
            return
        }

        if game.mode == .dead {
            game.undo()
            return
        }

        if isTiltActive {
            fireShutter()
        }
    }

    private func handleKeyPress(_ press: KeyPress) -> KeyPress.Result {
        guard !showingLevels, !showingSettings, !showingSplash else { return .ignored }

        switch press.key {
        case .upArrow:
            commitKeyboardDirection(.up)
            return .handled
        case .downArrow:
            commitKeyboardDirection(.down)
            return .handled
        case .leftArrow:
            commitKeyboardDirection(.left)
            return .handled
        case .rightArrow:
            commitKeyboardDirection(.right)
            return .handled
        case .return, .space:
            if game.mode == .won {
                advanceAfterWin()
            } else if game.mode == .dead {
                game.undo()
            } else if isTiltActive {
                fireShutter()
            }
            return .handled
        default:
            switch press.characters.lowercased() {
            case "w":
                commitKeyboardDirection(.up)
                return .handled
            case "s":
                commitKeyboardDirection(.down)
                return .handled
            case "a":
                commitKeyboardDirection(.left)
                return .handled
            case "d":
                commitKeyboardDirection(.right)
                return .handled
            case "z":
                if game.canUndo {
                    game.undo()
                }
                return .handled
            case "r":
                game.reset()
                sensor.recalibrate()
                return .handled
            default:
                return .ignored
            }
        }
    }

    private func commitKeyboardDirection(_ direction: Direction) {
        guard game.mode == .playing else { return }
        sensor.markShutterFired()
        game.commit(direction)
    }

    private func advanceAfterWin() {
        game.advanceToNextLevel()
        sensor.recalibrate()
    }

    private func fireShutter() {
        if let dir = sensor.directionForShutter() {
            sensor.markShutterFired()
            game.commit(dir)
        } else {
            Haptics.noOp()
            SoundEffects.play(.blocked)
            game.showHint(String(localized: "先倾斜瞄准"))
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
        if scenePhase == .active && !showingSplash && settingsController.settings.tiltEnabled {
            sensor.start(recalibrate: true)
        } else {
            sensor.stop()
        }
    }

    private func syncChargingAllowed() {
        sensor.isChargingAllowed = settingsController.settings.tiltEnabled
            && game.mode == .playing
            && !game.isAnimating
            && !showingLevels
            && !showingSettings
            && !showingSplash
    }
}

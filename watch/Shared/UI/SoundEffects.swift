import AVFoundation
import Foundation

public enum SfxCue: CaseIterable, Equatable, Sendable {
    case aim
    case blocked
    case slide
    case key
    case fall
    case win
    case undo
}

public enum SfxWaveform: Equatable, Sendable {
    case sine
    case triangle
    case square
    case sawtooth
}

public struct SfxToneStep: Equatable, Sendable {
    public let waveform: SfxWaveform
    public let freq: Double
    public let slideTo: Double?
    public let gain: Double
    public let attack: Double
    public let duration: Double
    public let delay: Double

    public init(
        waveform: SfxWaveform,
        freq: Double,
        slideTo: Double? = nil,
        gain: Double,
        attack: Double,
        duration: Double,
        delay: Double = 0
    ) {
        self.waveform = waveform
        self.freq = freq
        self.slideTo = slideTo
        self.gain = gain
        self.attack = attack
        self.duration = duration
        self.delay = delay
    }
}

public enum SfxSynth {
    private static let masterGain: Double = 6.0

    public static func steps(for cue: SfxCue) -> [SfxToneStep] {
        switch cue {
        case .aim:
            return [
                SfxToneStep(waveform: .triangle, freq: 740, gain: 0.07, attack: 0.004, duration: 0.04, delay: 0)
            ]
        case .blocked:
            return [
                SfxToneStep(waveform: .square, freq: 150, slideTo: 90, gain: 0.035, attack: 0.002, duration: 0.08, delay: 0)
            ]
        case .slide:
            return [
                SfxToneStep(waveform: .sine, freq: 240, slideTo: 150, gain: 0.09, attack: 0.004, duration: 0.10, delay: 0)
            ]
        case .key:
            return [
                SfxToneStep(waveform: .sine, freq: 660, gain: 0.07, attack: 0.004, duration: 0.08, delay: 0),
                SfxToneStep(waveform: .sine, freq: 990, gain: 0.06, attack: 0.004, duration: 0.12, delay: 0.07)
            ]
        case .fall:
            return [
                SfxToneStep(waveform: .sawtooth, freq: 260, slideTo: 70, gain: 0.05, attack: 0.004, duration: 0.26, delay: 0)
            ]
        case .win:
            return [
                SfxToneStep(waveform: .sine, freq: 523, gain: 0.07, attack: 0.005, duration: 0.12, delay: 0),
                SfxToneStep(waveform: .sine, freq: 659, gain: 0.07, attack: 0.005, duration: 0.12, delay: 0.10),
                SfxToneStep(waveform: .sine, freq: 784, gain: 0.07, attack: 0.005, duration: 0.20, delay: 0.20)
            ]
        case .undo:
            return [
                SfxToneStep(waveform: .sine, freq: 392, slideTo: 320, gain: 0.05, attack: 0.004, duration: 0.07, delay: 0)
            ]
        }
    }

    public static func render(cue: SfxCue, sampleRate: Double = 22_050) -> [Float] {
        guard sampleRate > 0 else { return [] }
        let cueSteps = steps(for: cue)
        guard !cueSteps.isEmpty else { return [] }

        let totalDuration = cueSteps.reduce(0.0) { max($0, $1.delay + $1.duration) }
        let totalFrames = max(1, Int(ceil(totalDuration * sampleRate)))
        var buffer = [Float](repeating: 0, count: totalFrames)

        for step in cueSteps {
            let startIndex = max(0, Int((step.delay * sampleRate).rounded()))
            let stepFrames = max(1, Int((step.duration * sampleRate).rounded()))
            let attackTime = min(max(0, step.attack), step.duration)
            let releaseDuration = max(1e-6, step.duration - attackTime)
            let startFreq = max(1.0, step.freq)
            let endFreq = step.slideTo.map { max(40.0, $0) }
            let freqRatio = endFreq.map { $0 / startFreq }
            let amplitude = step.gain * masterGain

            var phase = 0.0
            for i in 0..<stepFrames {
                let frameIndex = startIndex + i
                guard frameIndex < totalFrames else { break }

                let t = Double(i) / sampleRate
                let progress = step.duration > 0 ? min(1.0, max(0.0, t / step.duration)) : 1.0
                let freq = freqRatio.map { startFreq * pow($0, progress) } ?? startFreq

                let envelope: Double
                if attackTime > 0 && t < attackTime {
                    envelope = t / attackTime
                } else {
                    let releaseProgress = min(1.0, max(0.0, (t - attackTime) / releaseDuration))
                    envelope = pow(0.002, releaseProgress)
                }

                let rawSample: Double
                switch step.waveform {
                case .sine:
                    rawSample = sin(2.0 * .pi * phase)
                case .triangle:
                    rawSample = 4.0 * abs(phase - 0.5) - 1.0
                case .square:
                    rawSample = phase < 0.5 ? 1.0 : -1.0
                case .sawtooth:
                    rawSample = 2.0 * phase - 1.0
                }

                phase += freq / sampleRate
                phase -= floor(phase)

                let mixed = Double(buffer[frameIndex]) + rawSample * envelope * amplitude
                buffer[frameIndex] = Float(min(1.0, max(-1.0, mixed)))
            }
        }

        return buffer
    }
}

@MainActor
public enum SoundEffects {
    public static let preferredSessionCategory: AVAudioSession.Category = .playback
    public static let preferredSessionOptions: AVAudioSession.CategoryOptions = [.mixWithOthers]
    public static var isEnabled: Bool = true
    private static let player = SfxAudioPlayer()

    public static func play(_ cue: SfxCue) {
        guard isEnabled else { return }
        player.play(cue)
    }
}

@MainActor
private final class SfxAudioPlayer {
    private let sampleRate: Double = 22_050
    private let engine = AVAudioEngine()
    private let playerNode = AVAudioPlayerNode()
    private var format: AVAudioFormat?
    private var buffers: [SfxCue: AVAudioPCMBuffer] = [:]
    private var isNodeAttached = false
    private var isConfigured = false
    private var needsReconfigure = false
    private var observers: [NSObjectProtocol] = []

    init() {
        registerNotifications()
    }

    func play(_ cue: SfxCue) {
        if !isConfigured || needsReconfigure {
            configure()
        }
        guard isConfigured, let buffer = buffer(for: cue) else { return }

        do {
            if !engine.isRunning {
                let session = AVAudioSession.sharedInstance()
                try session.setCategory(
                    SoundEffects.preferredSessionCategory,
                    options: SoundEffects.preferredSessionOptions
                )
                try session.setActive(true)
                try engine.start()
            }
            playerNode.scheduleBuffer(buffer, at: nil, options: .interrupts)
            if !playerNode.isPlaying {
                playerNode.play()
            }
        } catch {
            // Audio hardware may be unavailable or temporarily interrupted; retry on next cue.
            needsReconfigure = true
        }
    }

    private func registerNotifications() {
        let center = NotificationCenter.default

        let configObserver = center.addObserver(
            forName: .AVAudioEngineConfigurationChange,
            object: engine,
            queue: nil
        ) { [weak self] _ in
            Task { @MainActor [weak self] in
                self?.markNeedsReconfigure()
            }
        }

        let interruptionObserver = center.addObserver(
            forName: AVAudioSession.interruptionNotification,
            object: nil,
            queue: nil
        ) { [weak self] notification in
            let rawType = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            let interruptionType = rawType.flatMap(AVAudioSession.InterruptionType.init(rawValue:))
            Task { @MainActor [weak self] in
                guard let self else { return }
                switch interruptionType {
                case .began:
                    self.playerNode.stop()
                    self.engine.pause()
                    self.needsReconfigure = true
                case .ended:
                    self.needsReconfigure = true
                case .none:
                    break
                @unknown default:
                    self.needsReconfigure = true
                }
            }
        }

        observers = [configObserver, interruptionObserver]
    }

    private func markNeedsReconfigure() {
        playerNode.stop()
        if engine.isRunning {
            engine.stop()
        }
        needsReconfigure = true
    }

    private func configure() {
        guard let monoFormat = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1) else {
            isConfigured = false
            return
        }

        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(
                SoundEffects.preferredSessionCategory,
                options: SoundEffects.preferredSessionOptions
            )
            try session.setActive(true)

            if engine.isRunning {
                engine.stop()
            }
            if !isNodeAttached {
                engine.attach(playerNode)
                isNodeAttached = true
            } else {
                engine.disconnectNodeOutput(playerNode)
            }
            engine.connect(playerNode, to: engine.mainMixerNode, format: monoFormat)
            engine.prepare()
            try engine.start()

            format = monoFormat
            isConfigured = true
            needsReconfigure = false
        } catch {
            // Audio hardware may be unavailable (e.g. headless CI simulator); retry on next cue.
            isConfigured = false
            needsReconfigure = true
        }
    }

    private func buffer(for cue: SfxCue) -> AVAudioPCMBuffer? {
        if let cached = buffers[cue] {
            return cached
        }
        guard let format else { return nil }
        let samples = SfxSynth.render(cue: cue, sampleRate: sampleRate)
        let frameCount = AVAudioFrameCount(samples.count)
        guard frameCount > 0,
              let pcmBuffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameCount),
              let channelData = pcmBuffer.floatChannelData else {
            return nil
        }

        pcmBuffer.frameLength = frameCount
        samples.withUnsafeBufferPointer { source in
            guard let baseAddress = source.baseAddress else { return }
            channelData[0].update(from: baseAddress, count: samples.count)
        }
        buffers[cue] = pcmBuffer
        return pcmBuffer
    }
}

import SwiftUI

public struct iOSOnboardingOverlayView: View {
    public let lockedDirection: Direction?
    public let tiltActive: Bool
    public let isPad: Bool

    @State private var pulse = false

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    private let darkInk = Color(red: 0.10, green: 0.08, blue: 0.05)

    public init(lockedDirection: Direction?, tiltActive: Bool, isPad: Bool) {
        self.lockedDirection = lockedDirection
        self.tiltActive = tiltActive
        self.isPad = isPad
    }

    public var body: some View {
        VStack {
            Spacer()
            pillContent
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(
                    (lockedDirection != nil ? gold.opacity(0.95) : Color.black.opacity(0.82)),
                    in: Capsule()
                )
                .overlay(
                    Capsule()
                        .stroke(gold.opacity(lockedDirection != nil ? 1.0 : 0.75), lineWidth: 1)
                )
                .scaleEffect(pulse ? 1.03 : 0.98)
                .padding(.bottom, 12)
        }
        .allowsHitTesting(false)
        .onAppear {
            withAnimation(.easeInOut(duration: 0.85).repeatForever(autoreverses: true)) {
                pulse = true
            }
        }
    }

    @ViewBuilder
    private var pillContent: some View {
        if !tiltActive {
            HStack(spacing: 6) {
                Image(systemName: isPad ? "hand.draw" : "hand.draw")
                    .font(.system(size: 13, weight: .semibold))
                Text(isPad ? String(localized: "滑动棋盘或按方向键移动弹珠") : String(localized: "滑动棋盘移动弹珠"))
                    .font(.system(size: 13, weight: .semibold))
            }
            .foregroundStyle(gold)
        } else if let dir = lockedDirection {
            HStack(spacing: 6) {
                Image(systemName: "hand.tap.fill")
                    .font(.system(size: 13, weight: .bold))
                Text("② 轻点「\(dir.arrowSymbol) 落下」")
                    .font(.system(size: 13, weight: .bold))
            }
            .foregroundStyle(darkInk)
        } else {
            HStack(spacing: 6) {
                Image(systemName: "gyroscope")
                    .font(.system(size: 13, weight: .semibold))
                Text("① 倾斜设备瞄准方向")
                    .font(.system(size: 13, weight: .semibold))
            }
            .foregroundStyle(gold)
        }
    }
}

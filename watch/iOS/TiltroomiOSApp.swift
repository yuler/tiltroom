import SwiftUI

@main
struct TiltroomiOSApp: App {
    var body: some Scene {
        WindowGroup {
            iOSGameView()
                .preferredColorScheme(.dark)
        }
    }
}

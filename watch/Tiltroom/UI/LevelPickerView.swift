import SwiftUI

public struct LevelPickerView: View {
    public let levels: [LevelSpec]
    public let chapters: [LevelChapter]
    public let currentIndex: Int
    public let bestMovesByLevelId: [Int: Int]
    @ObservedObject public var settingsController: SettingsController
    public let onSelect: (Int) -> Void
    public let onRecalibrate: () -> Void
    public let onShowGuide: () -> Void
    public let onResetProgress: () -> Void

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    private let columns = Array(repeating: GridItem(.flexible(), spacing: 5), count: 5)

    public init(
        levels: [LevelSpec],
        chapters: [LevelChapter] = LevelCatalog.chapters,
        currentIndex: Int,
        bestMovesByLevelId: [Int: Int],
        settingsController: SettingsController,
        onSelect: @escaping (Int) -> Void,
        onRecalibrate: @escaping () -> Void,
        onShowGuide: @escaping () -> Void = {},
        onResetProgress: @escaping () -> Void = {}
    ) {
        self.levels = levels
        self.chapters = chapters
        self.currentIndex = currentIndex
        self.bestMovesByLevelId = bestMovesByLevelId
        self.settingsController = settingsController
        self.onSelect = onSelect
        self.onRecalibrate = onRecalibrate
        self.onShowGuide = onShowGuide
        self.onResetProgress = onResetProgress
    }

    private var indexedLevels: [(index: Int, spec: LevelSpec)] {
        levels.enumerated().map { (index: $0.offset, spec: $0.element) }
    }

    private var currentLevelId: Int? {
        levels.indices.contains(currentIndex) ? levels[currentIndex].id : nil
    }

    public var body: some View {
        NavigationStack {
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 10) {
                        HStack(spacing: 4) {
                            Text("\(String(localized: "关卡")) \(bestMovesByLevelId.count)/\(levels.count)")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundStyle(gold)
                                .lineLimit(1)
                            Spacer(minLength: 2)
                            Button("归零") {
                                onRecalibrate()
                            }
                            .font(.system(size: 11, weight: .medium))
                            .buttonStyle(.bordered)
                            NavigationLink {
                                SettingsView(
                                    settingsController: settingsController,
                                    onReplayGuide: onShowGuide,
                                    onResetProgress: onResetProgress
                                )
                            } label: {
                                Image(systemName: "gearshape.fill")
                                    .font(.system(size: 11, weight: .medium))
                            }
                            .buttonStyle(.bordered)
                            .accessibilityLabel("设置")
                        }

                        ForEach(chapters) { chapter in
                            let chapterItems = indexedLevels.filter {
                                $0.spec.id >= chapter.startId && $0.spec.id <= chapter.endId
                            }
                            if !chapterItems.isEmpty {
                                let clearedCount = chapterItems.filter {
                                    bestMovesByLevelId[$0.spec.id] != nil
                                }.count

                                VStack(alignment: .leading, spacing: 5) {
                                    HStack(spacing: 4) {
                                        Text("\(chapter.localizedTitle) · \(chapter.startId)-\(chapter.endId)")
                                            .font(.system(size: 11, weight: .semibold))
                                            .foregroundStyle(.white.opacity(0.82))
                                            .lineLimit(1)
                                        Spacer(minLength: 2)
                                        Text("\(clearedCount)/\(chapterItems.count)")
                                            .font(.system(size: 10, weight: .medium, design: .monospaced))
                                            .foregroundStyle(clearedCount == chapterItems.count ? gold : .white.opacity(0.5))
                                    }
                                    .padding(.horizontal, 2)

                                    LazyVGrid(columns: columns, spacing: 5) {
                                        ForEach(chapterItems, id: \.spec.id) { item in
                                            let spec = item.spec
                                            let best = bestMovesByLevelId[spec.id]
                                            let isCurrent = item.index == currentIndex
                                            let isPar = (best ?? Int.max) <= spec.par

                                            Button {
                                                onSelect(item.index)
                                            } label: {
                                                ZStack(alignment: .topTrailing) {
                                                    Text("\(spec.id)")
                                                        .font(.system(size: 11, weight: isCurrent ? .bold : .medium, design: .rounded))
                                                        .minimumScaleFactor(0.8)
                                                        .lineLimit(1)
                                                        .frame(maxWidth: .infinity, minHeight: 27)
                                                        .background(
                                                            isCurrent
                                                                ? gold
                                                                : (best != nil ? Color.white.opacity(0.18) : Color.white.opacity(0.08)),
                                                            in: RoundedRectangle(cornerRadius: 7)
                                                        )
                                                        .foregroundStyle(
                                                            isCurrent
                                                                ? Color(red: 0.10, green: 0.08, blue: 0.05)
                                                                : .white
                                                        )

                                                    if isPar && !isCurrent {
                                                        Circle()
                                                            .fill(gold)
                                                            .frame(width: 5, height: 5)
                                                            .padding(3)
                                                    }
                                                }
                                            }
                                            .buttonStyle(.plain)
                                            .id(spec.id)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    .padding(.horizontal, 4)
                    .padding(.bottom, 8)
                }
                .onAppear {
                    if let targetId = currentLevelId {
                        DispatchQueue.main.async {
                            proxy.scrollTo(targetId, anchor: .center)
                        }
                    }
                }
            }
        }
    }
}

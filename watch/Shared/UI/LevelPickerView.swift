import SwiftUI

public struct LevelPickerView: View {
    public let levels: [LevelSpec]
    public let chapters: [LevelChapter]
    public let currentIndex: Int
    public let highestUnlockedIndex: Int
    public let bestMovesByLevelId: [Int: Int]
    public let onSelect: (Int) -> Void
    public let onClose: (() -> Void)?

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    #if os(iOS)
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass
    #endif

    public init(
        levels: [LevelSpec],
        chapters: [LevelChapter] = LevelCatalog.chapters,
        currentIndex: Int,
        highestUnlockedIndex: Int? = nil,
        bestMovesByLevelId: [Int: Int],
        onSelect: @escaping (Int) -> Void,
        onClose: (() -> Void)? = nil
    ) {
        self.levels = levels
        self.chapters = chapters
        self.currentIndex = currentIndex
        self.highestUnlockedIndex = highestUnlockedIndex ?? LevelProgress(
            currentLevelIndex: currentIndex,
            bestMovesByLevelId: bestMovesByLevelId
        ).highestUnlockedIndex(levels: levels)
        self.bestMovesByLevelId = bestMovesByLevelId
        self.onSelect = onSelect
        self.onClose = onClose
    }

    private var indexedLevels: [(index: Int, spec: LevelSpec)] {
        levels.enumerated().map { (index: $0.offset, spec: $0.element) }
    }

    private var currentLevelSpec: LevelSpec? {
        levels.indices.contains(currentIndex) ? levels[currentIndex] : nil
    }

    private var isWatch: Bool {
        #if os(watchOS)
        return true
        #else
        return false
        #endif
    }

    private var gridColumns: [GridItem] {
        #if os(iOS)
        let count = horizontalSizeClass == .regular ? 10 : 5
        let spacing: CGFloat = horizontalSizeClass == .regular ? 10 : 8
        return Array(repeating: GridItem(.flexible(), spacing: spacing), count: count)
        #else
        return Array(repeating: GridItem(.flexible(), spacing: 5), count: 5)
        #endif
    }

    public var body: some View {
        NavigationStack {
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: isWatch ? 10 : 18) {
                        HStack(spacing: 4) {
                            Text("\(String(localized: "关卡")) \(bestMovesByLevelId.count)/\(levels.count)")
                                .font(.system(size: isWatch ? 12 : 16, weight: .semibold))
                                .foregroundStyle(gold)
                                .lineLimit(1)
                            Spacer(minLength: 4)
                            if let current = currentLevelSpec {
                                Text("\(current.id) · \(current.localizedName)")
                                    .font(.system(size: isWatch ? 11 : 14, weight: .medium))
                                    .foregroundStyle(.white.opacity(0.68))
                                    .lineLimit(1)
                                    .truncationMode(.tail)
                            }
                        }

                        HStack(spacing: 4) {
                            Image(systemName: "lock.fill")
                                .font(.system(size: isWatch ? 8 : 11, weight: .semibold))
                            Text("通过上一关解锁下一关")
                                .font(.system(size: isWatch ? 10 : 13, weight: .medium))
                                .lineLimit(1)
                                .minimumScaleFactor(0.8)
                        }
                        .foregroundStyle(.white.opacity(0.5))
                        .frame(maxWidth: .infinity, alignment: .leading)

                        ForEach(chapters) { chapter in
                            let chapterItems = indexedLevels.filter {
                                $0.spec.id >= chapter.startId && $0.spec.id <= chapter.endId
                            }
                            if !chapterItems.isEmpty {
                                let clearedCount = chapterItems.filter {
                                    bestMovesByLevelId[$0.spec.id] != nil
                                }.count

                                VStack(alignment: .leading, spacing: isWatch ? 5 : 10) {
                                    HStack(spacing: 4) {
                                        Text("\(chapter.localizedTitle) · \(chapter.startId)-\(chapter.endId)")
                                            .font(.system(size: isWatch ? 11 : 15, weight: .semibold))
                                            .foregroundStyle(.white.opacity(0.85))
                                            .lineLimit(1)
                                        Spacer(minLength: 2)
                                        Text("\(clearedCount)/\(chapterItems.count)")
                                            .font(.system(size: isWatch ? 10 : 13, weight: .medium, design: .monospaced))
                                            .foregroundStyle(clearedCount == chapterItems.count ? gold : .white.opacity(0.5))
                                    }
                                    .padding(.horizontal, 2)

                                    LazyVGrid(columns: gridColumns, spacing: isWatch ? 5 : 8) {
                                        ForEach(chapterItems, id: \.spec.id) { item in
                                            let spec = item.spec
                                            let best = bestMovesByLevelId[spec.id]
                                            let isCurrent = item.index == currentIndex
                                            let isUnlocked = item.index <= highestUnlockedIndex
                                            let isPar = (best ?? Int.max) <= spec.par

                                            Button {
                                                onSelect(item.index)
                                            } label: {
                                                ZStack(alignment: .topTrailing) {
                                                    if isUnlocked {
                                                        Text("\(spec.id)")
                                                            .font(.system(size: isWatch ? 11 : 15, weight: isCurrent ? .bold : .medium, design: .rounded))
                                                            .minimumScaleFactor(0.8)
                                                            .lineLimit(1)
                                                            .frame(maxWidth: .infinity, minHeight: isWatch ? 27 : 44)
                                                            .background(
                                                                isCurrent
                                                                    ? gold
                                                                    : (best != nil ? Color.white.opacity(0.18) : Color.white.opacity(0.08)),
                                                                in: RoundedRectangle(cornerRadius: isWatch ? 7 : 10)
                                                            )
                                                            .foregroundStyle(
                                                                isCurrent
                                                                    ? Color(red: 0.10, green: 0.08, blue: 0.05)
                                                                    : .white
                                                            )

                                                        if isPar && !isCurrent {
                                                            Circle()
                                                                .fill(gold)
                                                                .frame(width: isWatch ? 5 : 6, height: isWatch ? 5 : 6)
                                                                .padding(isWatch ? 3 : 5)
                                                        }
                                                    } else {
                                                        HStack(spacing: isWatch ? 1.5 : 3) {
                                                            Image(systemName: "lock.fill")
                                                                .font(.system(size: isWatch ? 7.5 : 10, weight: .semibold))
                                                            Text("\(spec.id)")
                                                                .font(.system(size: isWatch ? 10 : 14, weight: .medium, design: .rounded))
                                                                .minimumScaleFactor(0.7)
                                                                .lineLimit(1)
                                                        }
                                                        .frame(maxWidth: .infinity, minHeight: isWatch ? 27 : 44)
                                                        .background(
                                                            Color.white.opacity(0.04),
                                                            in: RoundedRectangle(cornerRadius: isWatch ? 7 : 10)
                                                        )
                                                        .foregroundStyle(.white.opacity(0.32))
                                                    }
                                                }
                                            }
                                            .buttonStyle(.plain)
                                            .disabled(!isUnlocked)
                                            .accessibilityLabel(
                                                isUnlocked
                                                    ? "\(spec.id) · \(spec.localizedName)"
                                                    : "\(spec.id) · \(String(localized: "未解锁"))"
                                            )
                                            .id(spec.id)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    .padding(.horizontal, isWatch ? 4 : 16)
                    .padding(.vertical, isWatch ? 4 : 12)
                }
                .background(Color(red: 0.078, green: 0.067, blue: 0.055).ignoresSafeArea())
                .onAppear {
                    if let targetId = currentLevelSpec?.id {
                        DispatchQueue.main.async {
                            proxy.scrollTo(targetId, anchor: .center)
                        }
                    }
                }
            }
            #if os(iOS)
            .navigationTitle("关卡")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                if let onClose {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("完成") {
                            onClose()
                        }
                    }
                }
            }
            #endif
        }
    }
}

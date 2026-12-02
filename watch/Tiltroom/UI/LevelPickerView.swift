import SwiftUI

public struct LevelPickerView: View {
    public let levels: [LevelSpec]
    public let chapters: [LevelChapter]
    public let currentIndex: Int
    public let highestUnlockedIndex: Int
    public let bestMovesByLevelId: [Int: Int]
    public let onSelect: (Int) -> Void

    private let gold = Color(red: 0.906, green: 0.761, blue: 0.478)
    private let columns = Array(repeating: GridItem(.flexible(), spacing: 5), count: 5)

    public init(
        levels: [LevelSpec],
        chapters: [LevelChapter] = LevelCatalog.chapters,
        currentIndex: Int,
        highestUnlockedIndex: Int? = nil,
        bestMovesByLevelId: [Int: Int],
        onSelect: @escaping (Int) -> Void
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
    }

    private var indexedLevels: [(index: Int, spec: LevelSpec)] {
        levels.enumerated().map { (index: $0.offset, spec: $0.element) }
    }

    private var currentLevelSpec: LevelSpec? {
        levels.indices.contains(currentIndex) ? levels[currentIndex] : nil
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
                            Spacer(minLength: 4)
                            if let current = currentLevelSpec {
                                Text("\(current.id) · \(current.localizedName)")
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundStyle(.white.opacity(0.68))
                                    .lineLimit(1)
                                    .truncationMode(.tail)
                            }
                        }

                        HStack(spacing: 3) {
                            Image(systemName: "lock.fill")
                                .font(.system(size: 8, weight: .semibold))
                            Text("通过上一关解锁下一关")
                                .font(.system(size: 10, weight: .medium))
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
                                            let isUnlocked = item.index <= highestUnlockedIndex
                                            let isPar = (best ?? Int.max) <= spec.par

                                            Button {
                                                onSelect(item.index)
                                            } label: {
                                                ZStack(alignment: .topTrailing) {
                                                    if isUnlocked {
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
                                                    } else {
                                                        HStack(spacing: 1.5) {
                                                            Image(systemName: "lock.fill")
                                                                .font(.system(size: 7.5, weight: .semibold))
                                                            Text("\(spec.id)")
                                                                .font(.system(size: 10, weight: .medium, design: .rounded))
                                                                .minimumScaleFactor(0.7)
                                                                .lineLimit(1)
                                                        }
                                                        .frame(maxWidth: .infinity, minHeight: 27)
                                                        .background(
                                                            Color.white.opacity(0.04),
                                                            in: RoundedRectangle(cornerRadius: 7)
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
                    .padding(.horizontal, 4)
                    .padding(.bottom, 8)
                }
                .onAppear {
                    if let targetId = currentLevelSpec?.id {
                        DispatchQueue.main.async {
                            proxy.scrollTo(targetId, anchor: .center)
                        }
                    }
                }
            }
        }
    }
}

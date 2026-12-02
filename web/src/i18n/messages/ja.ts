import { SITE_LINKS } from "@/lib/constants";
import type { SiteMessages } from "./types";

export const jaMessages: SiteMessages = {
  header: {
    nav: {
      demo: "体験デモ",
      mechanic: "重力シャッター",
      features: "特徴",
      install: "インストール",
    },
    getOnAppStore: "App Store で入手",
    getOnAppStoreShort: "App Store",
    switchLanguageAria: "言語を切り替え",
  },
  footer: {
    metaLine:
      "Apple Watch 専用スタンドアロンアプリ（Watch-only） · watchOS 10.0 以降 · App Store で配信中",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
    support: "サポート",
    copyright: (year) => `© ${year} Tiltroom. All rights reserved.`,
    trademark:
      "Apple Watch、watchOS、App Store は Apple Inc. の登録商標です。",
  },
  qr: {
    alt: "App Store インストール用 QR コード",
    loading: "QR コードを生成中...",
    caption: "iPhone のカメラで読み取って App Store を開く",
  },
  landing: {
    hero: {
      storeBadge: "App Store で配信中",
      watchOnlyBadge: "Watch-only スタンドアロン",
      titleLine1: "傾けて狙い、",
      titleLine2: "タップで落とす。",
      subtitleBefore:
        "Tiltroom は Apple Watch 専用に設計されたスタンドアロン傾斜パズルゲーム。独自の",
      subtitleHighlight: "「重力シャッター」",
      subtitleAfter:
        "2ステップ操作により、手首を傾けて方向を決め、文字盤をタップして一気に滑らせる——小さな画面に心地よい機械的手応えを届けます。",
      ctaPrimary: "App Store で入手",
      ctaQr: "iPhone で QR 読み取り",
      qrDialogTitle: "QR コードで App Store を開く",
      qrDialogDesc:
        "iPhone のカメラで下の QR コードを読み取ると、App Store の Tiltroom ページが開きます。Watch-only アプリのため、ペアリング済みの Apple Watch にインストールされます。",
      qrDialogDirectLink: "App Store リンクを直接開く",
    },
    mechanic: {
      eyebrow: "GRAVITY SHUTTER",
      heading: "なぜリアルタイム傾斜ではなく「重力シャッター」なのか？",
      lead: "手首でリアルタイム傾斜パズルを遊ぶと、姿勢を少し変えただけで意図せず滑ってしまいます。Tiltroom は照準と実行を 2 段階に分け、一手を確実に決められます。",
      step1Tag: "STEP 01 · 傾けて狙う",
      step1Title: "手首を少し傾けると、方向が光る",
      step1Body:
        "文字盤のどの辺が下向きかをリアルタイムに感知し、その縁にウォームゴールドのガイドが点灯します。盤面をじっくり確認でき、ビー玉も木箱もまだ動きません。",
      step1Note:
        "手首を水平に保つと安全なデッドゾーンに入り、誤タップで滑ることはありません。",
      step2Tag: "STEP 02 · シャッターを切る",
      step2Title: "文字盤をタップ、一気に滑走",
      step2Body:
        "方向を決めて文字盤をタップすると「シャッター」が切られ、ビー玉と木箱が 4 方向のグリッドを一気に滑ります。Apple Watch の触覚フィードバックで壁への衝突や開錠も明確に伝わります。",
      step2Note:
        "文字盤上の 4 方向スワイプ（Swipe）にも対応。片手でも快適に遊べます。",
    },
    features: {
      eyebrow: "FEATURES",
      heading: "Apple Watch のために。余計なものは一切なし。",
      lead: "純粋な watchOS ネイティブ体験。開いてすぐ遊べ、いつでも中断可能。iPhone 不要、邪魔なポップアップもありません。",
      mechanismsBadge: "6 つのコアギミック",
      mechanismsTitle: "ひと目でわかるルール、奥深い組み合わせ",
      mechanismsDesc:
        "ゲーム全体は高コントラストな 6 種類の要素のみで構成。小型 OLED 文字盤でもくっきり見やすく設計されています。",
      mechanisms: [
        {
          id: "marble",
          name: "ビー玉",
          desc: "重力に沿って壁に当たるまで一気に滑走。鍵を取ると内側に光のリングが灯ります。",
        },
        {
          id: "key",
          name: "鍵",
          desc: "ビー玉が通過すると自動で取得し、そのステージの扉を金色に開錠します。",
        },
        {
          id: "door",
          name: "扉",
          desc: "鍵がない間は壁と同じように進路を塞ぎ、鍵を取ると金色に光って開きます。",
        },
        {
          id: "hole",
          name: "落とし穴",
          desc: "赤い警告リングの深い穴。ビー玉が落ちると失敗。迂回するか木箱で塞ぎましょう。",
        },
        {
          id: "crate",
          name: "木箱",
          desc: "ビー玉と一緒に重力で移動。ストッパーとして使ったり、穴に落として道を作れます。",
        },
        {
          id: "wall",
          name: "壁",
          desc: "グリッド迷路の骨格となり、最短手数（Par）を組み立てる支点になります。",
        },
      ],
      watchOnlyTitle: "Watch-only 単独動作",
      watchOnlyDesc:
        "余計な iPhone コンパニオンアプリは不要。インストールからプレイ、クリア記録・最短手数の保存まですべて Apple Watch 内で完結。30 秒で 1 ステージ解けます。",
      watchOsCompat: "watchOS 10.0 以降に対応",
      levelsCount: (total) => `全 ${total} ステージ`,
      levelsTitle: "手作業で磨き上げたパズル",
      levelsDesc:
        "1 手の入門ステージから 30 手の複数木箱ギミックまで、すべてのステージに最短手数（Par）チャレンジを用意。",
      swipeTitle: "スワイプ操作にも対応",
      swipeDesc:
        "手首の傾き操作に加え、文字盤の 4 方向スワイプ（Swipe）にも対応。ソファでくつろぎながら指一本でも遊べます。",
      privacyTitle: "完全ローカル・データ収集ゼロ",
      privacyDesc:
        "アカウント登録なし、広告なし、外部トラッキング SDK なし。進行データはすべてお使いの Watch 内にのみ保存されます。",
    },
    install: {
      badge: "AVAILABLE ON THE APP STORE",
      heading: "今すぐ Apple Watch で遊ぼう。",
      lead: "Tiltroom は App Store で無料配信中。3 ステップで Watch に導入できます：",
      steps: [
        {
          step: "01",
          title: "iPhone で App Store を開く",
          desc: "Apple Watch とペアリング済みの iPhone で App Store アプリを開きます。",
        },
        {
          step: "02",
          title: "Tiltroom を入手",
          desc: "このページの「App Store で入手」を押すか、iPhone のカメラで右の QR コードを読み取ります。",
        },
        {
          step: "03",
          title: "Apple Watch へインストール",
          desc: "Watch-only アプリのため、Tiltroom はペアリング済みの Apple Watch にインストールされます。iPhone 側にゲーム画面はありません。",
        },
      ],
      openAppStore: "App Store で開く",
      supportCta: "お困りですか？サポートを見る",
    },
  },
  demo: {
    directions: {
      up: "上",
      right: "右",
      down: "下",
      left: "左",
    },
    toolbar: {
      badge: (total) => `実機と同じ全 ${total} 問`,
      trialBadge: (freeCount, total) => `Web 体験版 ${freeCount} / 全 ${total} 問`,
      levelStatus: (id, total, name) => `ステージ ${id} / ${total} · ${name}`,
      levelStatusCompact: (id, name) => `ステージ ${id} · ${name}`,
      swipeHint: "文字盤をスワイプして操作",
      prevLevelAria: "前のステージ",
      nextLevelAria: "次のステージ",
      pickerLabel: (cleared, total) => `ステージ選択 (${cleared}/${total})`,
      unmuteAria: "サウンドをオン",
      muteAria: "サウンドをミュート",
      hideGyroAria: "ジャイロを隠す",
      showGyroAria: "ジャイロを表示",
      gyroButton: "ジャイロ",
      exitFullscreenAria: "全画面を終了",
      enterFullscreenAria: "全画面でプレイ",
      exitLabel: "終了",
      fullscreenLabel: "全画面",
    },
    picker: {
      sheetTitle: "ステージ選択",
      closeAria: "ステージ選択を閉じる",
      levelTitle: (id, name, par, bestMoves) =>
        bestMoves !== undefined
          ? `ステージ ${id} · ${name}（目標 ${par} 手 · 最短 ${bestMoves} 手）`
          : `ステージ ${id} · ${name}（目標 ${par} 手）`,
      lockedLevelTitle: (id, prevId) => `ステージ ${id} は未解放 · 先にステージ ${prevId} をクリアしてください`,
      watchOnlyLevelTitle: (id) => `ステージ ${id} · Apple Watch 版またはパスワードで解放`,
      unlockRuleHint: "ステージ進行：前のステージをクリアすると次が解放されます",
      watchOnlyTag: "Watch 版",
    },
    unlock: {
      dialogTitle: "体験版 20 ステージ制覇！",
      dialogDesc: (freeCount, total) =>
        `Web 体験版では最初の ${freeCount} ステージまでプレイできます。Apple Watch 版で全 ${total} ステージを遊ぶか、パスワードを入力して Web 版で続きを解放できます。`,
      inlineTitle: (startId, endId) => `ステージ ${startId}–${endId} · 続きのステージ`,
      inlineDesc: "Web 体験版はステージ 1–20 まで対応しています。Apple Watch 版で全 100 問を遊ぶか、パスワードで解放してください。",
      downloadTitle: "Apple Watch 版を入手",
      downloadCta: "App Store で入手",
      passwordTitle: "解放パスワードをお持ちですか？",
      passwordPlaceholder: "パスワードを入力",
      passwordSubmit: "全ステージを解放",
      passwordChecking: "確認中...",
      passwordError: "パスワードが正しくありません",
      continueReplay: "このまま 1–20 問を再プレイ",
    },
    watch: {
      selectLevelAria: "ステージを選択",
      undoAria: "1 手戻す",
      undoLabel: "1 手戻す",
      dropLabel: "落とす",
      idleLabel: "傾け / スワイプ",
      restartAria: "やり直す",
    },
    gyro: {
      aimedHint: (dirLabel) => `「${dirLabel}」に照準 · 離すか落とすをタップ`,
      idleHint: "ジャイロをドラッグして狙い、離すと滑走",
      groupAria: "重力ジャイロコントローラー",
      sectorAria: {
        up: "上に狙う",
        right: "右に狙う",
        down: "下に狙う",
        left: "左に狙う",
      },
      puckDrop: "落とす",
      puckIdle: "ジャイロ",
      footerHint: "ドラッグして離す · 方向をクリック後に落とす · 矢印キー + Space",
    },
    keyboardCard: {
      focusedTitle: "フォーカス中・操作アクティブ",
      unfocusedTitle: "文字盤をクリックしてフォーカス・キーボード有効化",
      body: "フォーカス中は文字盤を直接スワイプできるほか、↑ ↓ ← → キーで照準、Space キーで滑走できます。",
    },
    banners: {
      blocked: "進めない",
      fell: "穴に落ちた",
      cleared: "クリア！",
      trialCleared: (freeCount) => `体験版 ${freeCount} ステージ制覇！`,
      allCleared: (total) => `全 ${total} ステージ制覇！`,
      aimFirst: "先に傾けて狙う",
      hintExpanded: "文字盤をスワイプ、または上部のジャイロボタンを使用",
      hintDefault: "ジャイロをドラッグするか文字盤をスワイプ",
    },
  },
  legal: {
    backHome: "Tiltroom トップへ戻る",
    updatedDate: "発効日：2026 年 11 月 30 日",
    privacy: {
      badge: "データ収集ゼロ",
      title: "プライバシーポリシー",
      updatedMeta: (appName, bundleId) =>
        `発効日：2026 年 11 月 30 日 · ${appName}（${bundleId}）`,
      lead: "Tiltroom は Apple Watch 上のみで動作するパズルゲームです。個人データの収集・送信・販売は一切行いません。",
      sections: [
        {
          heading: "1. 個人データは収集しません",
          paragraphs: [
            "アカウント登録やログイン、広告、解析・クラッシュ送信 SDK、独自サーバーは一切ありません。氏名、メールアドレス、端末識別子、位置情報、ヘルスケアデータ、プレイ履歴を収集することはありません。",
          ],
        },
        {
          heading: "2. Watch 内にのみ留まる情報",
          paragraphs: [
            "プレイ中、重力方向を狙うために手首の傾きを読み取ります。この値はその場でのみ使用され、保存も外部送信もされません。",
            "クリア状況と最短手数は Watch 本体のローカル領域に保存されます。アプリを削除すると一緒に消去され、iPhone や他の Watch には同期されません。",
          ],
        },
        {
          heading: "3. Apple およびユーザーから任意で送信された内容",
          paragraphs: [
            "App Store からのダウンロードとインストールは Apple によって処理されます。開発者がお客様の Apple Account や決済情報、ダウンロード履歴にアクセスすることはありません。",
            `${SITE_LINKS.supportEmail} へのメールや GitHub Issues への投稿については、お客様が自ら送信した内容のみを確認し、返信の目的のみに使用します。`,
          ],
        },
        {
          heading: "4. 本ポリシーの適用範囲",
          paragraphs: [
            "本ポリシーは Tiltroom アプリ本体を対象としています。本ウェブサイトは製品紹介、プライバシーポリシー、利用規約、サポート案内のみを提供し、アカウント登録は不要です。",
          ],
        },
      ],
      contactHeading: "5. お問い合わせ",
      contactBeforeEmail: "プライバシーに関するお問い合わせは ",
      contactBetweenLinks: " へのメール、または ",
      contactAfterIssues: " よりご連絡ください。",
    },
    terms: {
      badge: "利用規約",
      title: "利用規約",
      updatedMeta: (appName, bundleId) =>
        `発効日：2026 年 11 月 30 日 · ${appName}（${bundleId}）`,
      lead: "Tiltroom をダウンロードまたは利用することで、以下の規約に同意したものとみなされます。本規約は Apple 標準ライセンスアプリケーション使用許諾契約（Standard EULA）と併せて適用されます。",
      sections: [
        {
          heading: "1. ライセンス",
          paragraphs: [
            "Tiltroom は App Store を通じて提供され、ご自身の Apple Watch 上での個人的かつ非商用目的の利用を許諾します。アプリは無料で、アプリ内課金やサブスクリプションはありません。",
            "本アプリは Watch-only アプリです。iPhone 上にプレイ画面はなく、インストール後はペアリング済みの Apple Watch で起動してください。",
          ],
        },
        {
          heading: "2. ローカル進行データ",
          paragraphs: [
            "クリア記録と最短手数は現在の Watch 本体にのみ保存されます。アプリの削除、Watch の買い替え、ローカルデータ消去後に進行状況は自動復元されません。",
          ],
        },
        {
          heading: "3. 安全上の注意",
          paragraphs: [
            "運転中、自転車の走行中、その他周囲や道路に注意を払う必要がある場面ではプレイしないでください。",
          ],
        },
        {
          heading: "4. 知的財産権",
          paragraphs: [
            "ステージ、UI、テキスト、コードの権利は開発者に帰属します。許可なくアプリ内容を複製または再配布しないでください。",
          ],
        },
        {
          heading: "5. バージョンについて",
          paragraphs: [
            "App Store 版が正式リリースです。プレビューや TestFlight ビルドは保証対象外であり、ステージ・操作・ローカル進行データが変更される場合があります。",
          ],
        },
      ],
    },
    support: {
      badge: "サポート",
      title: "サポート・よくある質問",
      lead: "Tiltroom は Apple Watch 向けの傾斜パズルです。手首を傾けて重力方向を狙い、シャッターを切るとビー玉と木箱が壁に当たるまで滑走します。全 100 ステージ。iPhone アプリもアカウントも不要です。",
      faqHeading: "よくある質問（FAQ）",
      faqs: [
        {
          q: "Apple Watch へのインストール方法は？",
          a: "ペアリング済みの iPhone で App Store を開き、Tiltroom を入手してください。Watch-only アプリのため Apple Watch に直接インストールされ、iPhone 側にゲーム画面はありません。watchOS 10 以降が必要です。",
        },
        {
          q: "重力シャッターの操作方法は？",
          a: "まず手首を片側へ傾け、文字盤の縁に方向ガイドが光ってから文字盤をタップします。手首が水平な状態でのタップは誤操作防止のため反応しません。文字盤上の 4 方向スワイプや Digital Crown の回転でも方向を選べます。ビー玉が鍵を通過すると扉が開き、落とし穴に落ちると失敗、木箱はストッパーにも穴埋めにも使えます。",
        },
        {
          q: "別の Apple Watch に進行状況は同期されますか？",
          a: "同期されません。クリア状況と最短手数はその Watch 本体にのみ保存され、アプリを削除すると消去されます。",
        },
        {
          q: "アプリはデータを収集しますか？",
          a: "収集しません。手首の傾きは Watch 内での照準にのみ使用され、外部に送信されません。詳しくはプライバシーポリシーをご覧ください。",
        },
        {
          q: "不具合の報告方法は？",
          a: `${SITE_LINKS.supportEmail} 宛てのメール、または GitHub Issues にてご連絡ください。Apple Watch のモデルと watchOS バージョンを添えていただけると助かります。`,
        },
      ],
      feedbackHeading: "不具合報告・ご要望の送信",
      feedbackBeforeEmail: "メール ",
      feedbackAfterEmail:
        "、または GitHub Issues よりお寄せください。Apple Watch のモデルと watchOS バージョンを添えていただけると助かります。",
      feedbackButton: "GitHub Issues を開く",
    },
  },
};

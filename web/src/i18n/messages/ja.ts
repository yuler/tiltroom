import type { SiteMessages } from "./types";

export const jaMessages: SiteMessages = {
  header: {
    nav: {
      demo: "体験デモ",
      mechanic: "重力シャッター",
      features: "特徴",
      install: "インストール",
    },
    joinTestFlight: "TestFlight に参加",
    switchLanguageAria: "言語を切り替え",
  },
  footer: {
    metaLine:
      "Apple Watch 専用スタンドアロンアプリ（Watch-only） · watchOS 10.0 以降 · TestFlight パブリックベータ公開中",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
    support: "サポート",
    copyright: (year) => `© ${year} Tiltroom. All rights reserved.`,
    trademark:
      "Apple Watch、watchOS、TestFlight は Apple Inc. の登録商標です。",
  },
  qr: {
    alt: "TestFlight インストール用 QR コード",
    loading: "QR コードを生成中...",
    caption: "iPhone のカメラで読み取って TestFlight を開く",
  },
  landing: {
    hero: {
      betaBadge: "TestFlight パブリックベータ公開中 · App Store 近日公開",
      watchOnlyBadge: "Watch-only スタンドアロン",
      titleLine1: "傾けて狙い、",
      titleLine2: "タップで落とす。",
      subtitleBefore:
        "Tiltroom は Apple Watch 専用に設計されたスタンドアロン傾斜パズルゲーム。独自の",
      subtitleHighlight: "「重力シャッター」",
      subtitleAfter:
        "2ステップ操作により、手首を傾けて方向を決め、文字盤をタップして一気に滑らせる——小さな画面に心地よい機械的手応えを届けます。",
      ctaPrimary: "TestFlight で先行体験",
      ctaQr: "iPhone で QR 読み取り",
      qrDialogTitle: "QR コードで TestFlight に参加",
      qrDialogDesc:
        "iPhone のカメラで下の QR コードを読み取り、招待を承認するとペアリング済みの Apple Watch に自動インストールされます。",
      qrDialogDirectLink: "招待リンクを直接開く",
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
      badge: "TESTFLIGHT PUBLIC BETA",
      heading: "今すぐ Apple Watch で遊ぼう。",
      lead: "Tiltroom は App Store 正式公開に先駆け、Apple TestFlight で無料パブリックベータを実施中。3 ステップで Watch に導入できます：",
      steps: [
        {
          step: "01",
          title: "iPhone に TestFlight を導入",
          desc: "未導入の場合は、App Store から Apple 公式の無料 TestFlight アプリをダウンロードしてください。",
        },
        {
          step: "02",
          title: "Tiltroom の招待リンクを開く",
          desc: "このページの「TestFlight に参加」を押すか、iPhone のカメラで右の QR コードを読み取ります。",
        },
        {
          step: "03",
          title: "Apple Watch へ自動インストール",
          desc: "Watch-only アプリのため、テスト参加を承認すると自動的に Apple Watch へインストールされます。",
        },
      ],
      openInvite: "TestFlight 招待リンクを開く",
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
      levelStatus: (id, total, name) => `ステージ ${id} / ${total} · ${name}`,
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
      levelTitle: (id, name, par) => `ステージ ${id} · ${name}（目標 ${par} 手）`,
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
      allCleared: (total) => `全 ${total} ステージ制覇！`,
      aimFirst: "先に傾けて狙う",
      hintExpanded: "文字盤をスワイプ、または上部のジャイロボタンを使用",
      hintDefault: "ジャイロをドラッグするか文字盤をスワイプ",
    },
  },
  legal: {
    backHome: "Tiltroom トップへ戻る",
    privacy: {
      badge: "データ収集ゼロ",
      title: "プライバシーポリシー",
      updatedMeta: (appName, bundleId) =>
        `最終更新：2026 年 11 月 · 対象アプリ：${appName}（Bundle ID：${bundleId}）`,
      sections: [
        {
          heading: "1. 個人データは一切収集しません",
          body: "Tiltroom は端末内のみで完結する Apple Watch 専用スタンドアロンアプリ（Watch-only）です。アカウント登録やログイン機能はなく、サードパーティの広告・解析 SDK も一切組み込んでいません。氏名、メールアドレス、端末識別子、位置情報、利用履歴などの収集・保存・送信は行いません。",
        },
        {
          heading: "2. センサー情報とローカル保存について",
          body: "プレイ中は「重力シャッター」の照準方向を計算するため、Apple Watch のモーション重力方向を端末内でリアルタイムに参照するのみです。センサー値が記録・永続化・外部送信されることはありません。クリア記録や最短手数は Watch 本体のローカル領域にのみ保存され、アプリ削除時にシステムにより自動消去されます。",
        },
        {
          heading: "3. TestFlight および Apple の診断情報",
          body: "TestFlight パブリックベータ期間中に、ユーザーが任意でクラッシュログやフィードバックを Apple TestFlight 経由で送信した場合、その取り扱いは Apple のプライバシーポリシーおよび TestFlight 利用規約に従います。",
        },
      ],
      contactHeading: "4. お問い合わせ",
      contactBeforeLink:
        "本プライバシーポリシーに関するご質問は、",
      contactAfterLink: " より開発者までご連絡ください。",
    },
    terms: {
      badge: "利用規約",
      title: "利用規約",
      updatedMeta: (appName, bundleId) =>
        `最終更新：2026 年 11 月 · 対象アプリ：${appName}（${bundleId}）`,
      sections: [
        {
          heading: "1. 利用許諾の範囲",
          body: "Tiltroom は、Apple TestFlight および今後の App Store 経由で、Apple Watch 上での個人的かつ非商用目的の利用を許諾するものです。ユーザーは Apple メディアサービス利用規約および関連ガイドラインを遵守するものとします。",
        },
        {
          heading: "2. パブリックベータ版について",
          body: "TestFlight で配布されるビルドは公開テスト版であり、ステージ構成・操作感・ビジュアルはアップデートにより変更される場合があります。ローカル進行データは通常アップデート後も保持されますが、テスト版におけるデータの永続性は保証されません。",
        },
        {
          heading: "3. 安全上の注意",
          body: "運転中、自転車の走行中、その他周囲への注意が必要な移動中には本ゲームをプレイしないでください。",
        },
        {
          heading: "4. 知的財産権および規約の変更",
          body: "Tiltroom のステージ設計、デザイン、テキスト、ソースコードは関連する知的財産法により保護されています。本規約は必要に応じて改定され、本ページに最新の発効日を掲示します。",
        },
      ],
    },
    support: {
      badge: "サポート",
      title: "サポート・よくある質問",
      subtitle: (appName) =>
        `${appName} のインストール方法、操作方法、フィードバック窓口について。`,
      faqHeading: "よくある質問（FAQ）",
      faqs: [
        {
          q: "Apple Watch に Tiltroom をインストールするには？",
          a: "ペアリング済みの iPhone に Apple 公式の TestFlight をインストールした上で、本サイトの TestFlight 招待リンクからテストに参加してください。Watch-only アプリのため承認後に Apple Watch へ自動インストールされます（iPhone の TestFlight → Tiltroom から「Apple Watch で App を表示」をオンにすることもできます）。",
        },
        {
          q: "手首を水平にした状態でタップしても反応しないのはなぜ？",
          a: "「重力シャッター」の誤操作防止デッドゾーンによる仕様です。文字盤の縁に金色の方向ガイドが光るまで手首を少し傾けてからタップしてください。文字盤上で 4 方向に直接スワイプ（Swipe）して操作することもできます。",
        },
        {
          q: "アプリを削除したり Watch を機種変更した場合、進行状況は引き継がれますか？",
          a: "現在の v1 は Watch 本体ローカル保存のみで、アカウント機能やクラウド同期には対応していません。アプリを削除するとローカルのクリア記録と最短手数は消去されます。",
        },
        {
          q: "不具合の報告やステージの提案はどこから送れますか？",
          a: "GitHub Issues から直接ご報告いただくか、TestFlight アプリ内の「ベータ版のフィードバックを送信」よりスクリーンショットと watchOS バージョンを添えてお送りください。",
        },
      ],
      feedbackHeading: "不具合報告・ご要望の送信",
      feedbackDesc:
        "GitHub Issues よりお寄せください。Apple Watch のモデルと watchOS バージョンを添えていただけると助かります。",
      feedbackButton: "GitHub Issues を開く",
    },
  },
};

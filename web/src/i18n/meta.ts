import type { Locale, PageKind } from "./locale";

export interface PageMetaEntry {
  readonly title: string;
  readonly description: string;
}

export const PAGE_META: Record<Locale, Record<PageKind, PageMetaEntry>> = {
  en: {
    home: {
      title: "Tiltroom — Gravity-Shutter Puzzle Game for Apple Watch",
      description:
        "Tiltroom is a standalone Watch-only gravity puzzle game for Apple Watch. Tilt your wrist to aim, tap the shutter to drop. Public Beta now open on TestFlight.",
    },
    privacy: {
      title: "Privacy Policy — Tiltroom",
      description:
        "Tiltroom Privacy Policy: standalone Apple Watch app with local-only progress and zero personal data collection.",
    },
    terms: {
      title: "Terms of Use — Tiltroom",
      description:
        "Tiltroom Terms of Use for the standalone Apple Watch puzzle game distributed via TestFlight and the App Store.",
    },
    support: {
      title: "Support & FAQ — Tiltroom",
      description:
        "Installation guide, controls FAQ, and feedback channels for the Tiltroom Apple Watch game.",
    },
  },
  zh: {
    home: {
      title: "Tiltroom — 面向 Apple Watch 的重力快门解谜游戏",
      description:
        "Tiltroom 是一款面向 Apple Watch 的独立（Watch-only）倾斜解谜游戏。先倾腕瞄准，再轻点快门释放滑落，现已开启 TestFlight 公测。",
    },
    privacy: {
      title: "隐私政策 — Tiltroom",
      description:
        "Tiltroom Apple Watch 独立应用隐私政策：纯手表本地运行与存档，不收集任何个人数据。",
    },
    terms: {
      title: "用户协议 — Tiltroom",
      description:
        "Tiltroom Apple Watch 独立应用用户协议与使用条款说明。",
    },
    support: {
      title: "技术支持与常见问题 — Tiltroom",
      description:
        "Tiltroom Apple Watch 安装说明、重力快门玩法常见问题与问题反馈入口。",
    },
  },
  ja: {
    home: {
      title: "Tiltroom — Apple Watch 向け重力シャッターパズルゲーム",
      description:
        "Tiltroom は Apple Watch 専用のスタンドアロン（Watch-only）傾斜パズルゲーム。手首を傾けて狙いを定め、タップでシャッターを切って滑らせる。TestFlight パブリックベータ公開中。",
    },
    privacy: {
      title: "プライバシーポリシー — Tiltroom",
      description:
        "Tiltroom プライバシーポリシー：Apple Watch 単体で動作し、進行状況はローカル保存のみ。個人データは一切収集しません。",
    },
    terms: {
      title: "利用規約 — Tiltroom",
      description:
        "Apple Watch 向けスタンドアロンパズルゲーム Tiltroom の利用規約。",
    },
    support: {
      title: "サポート・よくある質問 — Tiltroom",
      description:
        "Tiltroom のインストール方法、操作方法の FAQ、フィードバック窓口をご案内します。",
    },
  },
};

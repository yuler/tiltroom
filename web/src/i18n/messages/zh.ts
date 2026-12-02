import {
  legalUpdated,
  privacyLead,
  privacySections,
  supportFaqs,
  supportLead,
  termsLead,
  termsSections,
} from "@/legalCopy";
import type { SiteMessages } from "./types";

export const zhMessages: SiteMessages = {
  header: {
    nav: {
      demo: "交互试玩",
      mechanic: "重力快门",
      features: "核心特性",
      install: "安装指南",
    },
    getOnAppStore: "前往 App Store",
    getOnAppStoreShort: "App Store",
    switchLanguageAria: "切换语言",
  },
  footer: {
    metaLine:
      "Apple Watch 独立应用（Watch-only） · watchOS 10.0 及以上 · 现已登陆 App Store",
    privacy: "隐私政策",
    terms: "用户协议",
    support: "技术支持",
    copyright: (year) => `© ${year} Tiltroom. 保留所有权利。`,
    trademark: "Apple Watch、watchOS 与 App Store 均为 Apple Inc. 的注册商标。",
  },
  qr: {
    alt: "App Store 安装二维码",
    loading: "生成二维码中...",
    caption: "用 iPhone 相机扫码打开 App Store",
  },
  landing: {
    hero: {
      storeBadge: "现已登陆 App Store",
      watchOnlyBadge: "Watch-only 独立应用",
      titleLine1: "抬腕瞄准，",
      titleLine2: "快门落定。",
      subtitleBefore:
        "Tiltroom 是一款专为 Apple Watch 打造的独立倾斜解谜游戏。独创",
      subtitleHighlight: "「重力快门」",
      subtitleAfter:
        "两步操控，先侧腕选定重力方向，再轻点表盘释放滑落——在方寸屏幕间体验恰到好处的机械手感。",
      ctaPrimary: "前往 App Store",
      ctaQr: "iPhone 扫码安装",
      qrDialogTitle: "扫码打开 App Store",
      qrDialogDesc:
        "使用 iPhone 相机扫描下方二维码，即可在 App Store 获取 Tiltroom。作为 Watch-only 应用，会安装到已配对的 Apple Watch。",
      qrDialogDirectLink: "直接打开 App Store 链接",
    },
    mechanic: {
      eyebrow: "GRAVITY SHUTTER",
      heading: "为什么是「重力快门」，而不是实时倾倒？",
      lead: "在手腕上玩实时倾斜游戏，稍微换个坐姿就会误触滑飞。Tiltroom 将重力解谜拆成清晰可控的两步，让每一次决策都干脆利落。",
      step1Tag: "STEP 01 · 倾腕瞄准",
      step1Title: "手腕微侧，方向先亮",
      step1Body:
        "手表实时感知哪一条表盘边缘更朝下，并在屏幕边缘点亮暖金方向指示。你可以从容观察棋盘路线、确认落点，此时棋盘上的弹珠与木箱纹丝不动。",
      step1Note: "腕部放平时自动进入安全死区，误点屏幕不会触发滑落。",
      step2Tag: "STEP 02 · 快门释放",
      step2Title: "轻点表盘，一滑到底",
      step2Body:
        "确认方向后轻点表盘按下「快门」，弹珠与木箱立刻沿 4 向离散格干脆滑落，配合 Apple Watch 触感反馈，每一步撞墙与开门都清晰可感。",
      step2Note:
        "也支持在表盘上直接向四向滑动（Swipe），单手通勤同样顺畅。",
    },
    features: {
      eyebrow: "FEATURES",
      heading: "为 Apple Watch 而生，不多一分冗余。",
      lead: "纯粹的 watchOS 原生体验：打开即玩、随时暂停，不依赖手机、不弹窗打扰。",
      mechanismsBadge: "6 种核心机关",
      mechanismsTitle: "规则一眼看懂，组合层层递进",
      mechanismsDesc:
        "全游戏仅由 6 种高对比度视觉元素组成，在小尺寸 OLED 表盘上依然清晰锐利。",
      mechanisms: [
        {
          id: "marble",
          name: "弹珠",
          desc: "暖金弹珠随重力一路滑行至撞墙停下，拾取钥匙后内圈亮起光环。",
        },
        {
          id: "key",
          name: "钥匙",
          desc: "弹珠滑过即自动拾取，随即点亮并解锁本关大门。",
        },
        {
          id: "door",
          name: "大门",
          desc: "未持钥匙时如同墙壁阻挡滑行；拾取钥匙后亮金开启。",
        },
        {
          id: "hole",
          name: "黑洞",
          desc: "带红橙警示环的深坑，弹珠滑入即失败；需要绕行或借木箱填坑。",
        },
        {
          id: "crate",
          name: "木箱",
          desc: "与弹珠同步受重力滑行，既能当挡板卡位，也能落洞消障。",
        },
        {
          id: "wall",
          name: "墙壁",
          desc: "构成方格迷宫骨架，规划最少步数（Par）的停靠支点。",
        },
      ],
      watchOnlyTitle: "Watch-only 独立运行",
      watchOnlyDesc:
        "没有多余的 iPhone 伴侣端。安装、游玩与通关最佳步数存档全部留在 Apple Watch 本地，抬腕 30 秒就能解完一关。",
      watchOsCompat: "兼容 watchOS 10.0 及以上",
      levelsCount: (total) => `${total} 关`,
      levelsTitle: "手工打磨解谜关卡",
      levelsDesc:
        "从 1 步直走入门到 30 步多箱联动的烧脑谜题，每关均设有最佳步数（Par）挑战。",
      swipeTitle: "表盘直滑兜底操作",
      swipeDesc:
        "除手腕倾斜瞄准外，亦保留表盘四向直接滑动（Swipe），躺在沙发上也能轻松单指通关。",
      privacyTitle: "纯本地 · 零数据收集",
      privacyDesc:
        "无账号登录、无广告、无第三方追踪 SDK。所有进度仅存储在你的手表设备中。",
    },
    install: {
      badge: "AVAILABLE ON THE APP STORE",
      heading: "现在就在 Apple Watch 上开玩。",
      lead: "Tiltroom 已在 App Store 免费上架。3 步即可装进你的手表：",
      steps: [
        {
          step: "01",
          title: "在 iPhone 打开 App Store",
          desc: "使用已与 Apple Watch 配对的 iPhone，打开 App Store 应用。",
        },
        {
          step: "02",
          title: "获取 Tiltroom",
          desc: "点击本页「前往 App Store」按钮，或用 iPhone 相机扫描右侧二维码。",
        },
        {
          step: "03",
          title: "直接安装到 Apple Watch",
          desc: "作为 Watch-only 独立应用，Tiltroom 会装到你的手表上，iPhone 里没有游戏界面。",
        },
      ],
      openAppStore: "打开 App Store",
      supportCta: "遇到问题？查看技术支持",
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
      badge: (total) => `实机同款 ${total} 关`,
      trialBadge: (freeCount, total) => `网页试玩前 ${freeCount} 关 · 共 ${total} 关`,
      levelStatus: (id, total, name) => `第 ${id} / ${total} 关 · ${name}`,
      levelStatusCompact: (id, name) => `第 ${id} 关 · ${name}`,
      swipeHint: "在表盘上向四向滑动即可操控",
      prevLevelAria: "上一关",
      nextLevelAria: "下一关",
      pickerLabel: (cleared, total) => `选关 (${cleared}/${total})`,
      unmuteAria: "打开声音",
      muteAria: "关闭声音",
      hideGyroAria: "隐藏陀螺仪",
      showGyroAria: "显示陀螺仪",
      gyroButton: "陀螺仪",
      exitFullscreenAria: "退出全屏",
      enterFullscreenAria: "全屏游玩",
      exitLabel: "退出",
      fullscreenLabel: "全屏游玩",
    },
    picker: {
      sheetTitle: "选择关卡",
      closeAria: "关闭选关",
      levelTitle: (id, name, par, bestMoves) =>
        bestMoves !== undefined
          ? `第 ${id} 关 · ${name}（标准 ${par} 步 · 最佳 ${bestMoves} 步）`
          : `第 ${id} 关 · ${name}（标准 ${par} 步）`,
      lockedLevelTitle: (id, prevId) => `第 ${id} 关未解锁 · 请先通过第 ${prevId} 关`,
      watchOnlyLevelTitle: (id) => `第 ${id} 关 · 下载 Apple Watch 版或输入密码解锁`,
      unlockRuleHint: "闯关模式：通过上一关解锁下一关",
      watchOnlyTag: "手表端",
    },
    unlock: {
      dialogTitle: "前 20 关试玩已通关！",
      dialogDesc: (freeCount, total) =>
        `网页端默认开放前 ${freeCount} 关。下载 Apple Watch 版即可畅玩全部 ${total} 关，或输入解锁密码在网页端继续挑战。`,
      inlineTitle: (startId, endId) => `第 ${startId}–${endId} 关 · 更多关卡`,
      inlineDesc: "网页端仅开放前 20 关。下载 Apple Watch 版体验全部 100 关，或输入解锁密码跳过下载。",
      downloadTitle: "下载 Apple Watch 版",
      downloadCta: "前往 App Store 下载",
      passwordTitle: "已有解锁密码？",
      passwordPlaceholder: "输入解锁密码",
      passwordSubmit: "解锁全部关卡",
      passwordChecking: "验证中...",
      passwordError: "密码不正确，请重试",
      continueReplay: "留在网页重玩前 20 关",
    },
    watch: {
      selectLevelAria: "选择关卡",
      undoAria: "退一步",
      undoLabel: "退一步",
      dropLabel: "落下",
      idleLabel: "倾腕/滑动",
      restartAria: "重来",
    },
    gyro: {
      aimedHint: (dirLabel) => `已瞄准「${dirLabel}」· 松手或点落下释放`,
      idleHint: "拖拽陀螺仪瞄准，松手触发滑落",
      groupAria: "重力陀螺仪控制器",
      sectorAria: {
        up: "向上瞄准",
        right: "向右瞄准",
        down: "向下瞄准",
        left: "向左瞄准",
      },
      puckDrop: "落下",
      puckIdle: "陀螺",
      footerHint: "支持拖拽松手 · 单击方向后再点落下 · 键盘方向键 + 空格",
    },
    keyboardCard: {
      focusedTitle: "已聚焦 · 操控已激活",
      unfocusedTitle: "点击表盘聚焦 · 启用键盘操控",
      body: "聚焦时可直接在表盘上滑动（Swipe）操作，也支持键盘 ↑ ↓ ← → 方向键瞄准、空格键落下。",
    },
    banners: {
      blocked: "被挡住了",
      fell: "掉进洞了",
      cleared: "过关！",
      trialCleared: (freeCount) => `前 ${freeCount} 关试玩通关！`,
      allCleared: (total) => `全部 ${total} 关通关！`,
      aimFirst: "先倾腕瞄准",
      hintExpanded: "直接滑动表盘，或点顶栏陀螺仪按钮",
      hintDefault: "拖动陀螺仪或直接滑动表盘",
    },
  },
  legal: {
    backHome: "返回 Tiltroom 首页",
    updatedDate: legalUpdated,
    privacy: {
      badge: "零数据收集",
      title: "隐私政策",
      updatedMeta: (appName, bundleId) =>
        `${legalUpdated} · ${appName}（${bundleId}）`,
      lead: privacyLead,
      sections: privacySections,
      contactHeading: "5. 联系我们",
      contactBeforeEmail: "隐私问题请写邮件到 ",
      contactBetweenLinks: "，或到 ",
      contactAfterIssues: "。",
    },
    terms: {
      badge: "使用条款",
      title: "用户协议",
      updatedMeta: (appName, bundleId) =>
        `${legalUpdated} · ${appName}（${bundleId}）`,
      lead: termsLead,
      sections: termsSections,
    },
    support: {
      badge: "技术支持",
      title: "支持与常见问题",
      lead: supportLead,
      faqHeading: "常见问题（FAQ）",
      faqs: supportFaqs,
      feedbackHeading: "提交问题或功能建议",
      feedbackBeforeEmail: "邮件 ",
      feedbackAfterEmail:
        "，或前往 GitHub Issues。请附上 Apple Watch 型号与 watchOS 版本。",
      feedbackButton: "前往 GitHub Issues",
    },
  },
};

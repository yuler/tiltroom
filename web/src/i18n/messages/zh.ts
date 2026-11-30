import type { SiteMessages } from "./types";

export const zhMessages: SiteMessages = {
  header: {
    nav: {
      demo: "交互试玩",
      mechanic: "重力快门",
      features: "核心特性",
      install: "安装指南",
    },
    joinTestFlight: "加入 TestFlight",
    switchLanguageAria: "切换语言",
  },
  footer: {
    metaLine:
      "Apple Watch 独立应用（Watch-only） · watchOS 10.0 及以上 · 当前处于 TestFlight 公测阶段",
    privacy: "隐私政策",
    terms: "用户协议",
    support: "技术支持",
    copyright: (year) => `© ${year} Tiltroom. 保留所有权利。`,
    trademark: "Apple Watch、watchOS 与 TestFlight 均为 Apple Inc. 的注册商标。",
  },
  qr: {
    alt: "TestFlight 安装二维码",
    loading: "生成二维码中...",
    caption: "用 iPhone 相机扫码直达 TestFlight",
  },
  landing: {
    hero: {
      betaBadge: "TestFlight 公测中 · 即将登陆 App Store",
      watchOnlyBadge: "Watch-only 独立应用",
      titleLine1: "抬腕瞄准，",
      titleLine2: "快门落定。",
      subtitleBefore:
        "Tiltroom 是一款专为 Apple Watch 打造的独立倾斜解谜游戏。独创",
      subtitleHighlight: "「重力快门」",
      subtitleAfter:
        "两步操控，先侧腕选定重力方向，再轻点表盘释放滑落——在方寸屏幕间体验恰到好处的机械手感。",
      ctaPrimary: "通过 TestFlight 抢先体验",
      ctaQr: "iPhone 扫码安装",
      qrDialogTitle: "扫码加入 TestFlight 公测",
      qrDialogDesc:
        "使用 iPhone 相机扫描下方二维码，接受邀请后将自动安装到已配对的 Apple Watch。",
      qrDialogDirectLink: "直接打开邀请链接",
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
      badge: "TESTFLIGHT PUBLIC BETA",
      heading: "现在就在 Apple Watch 上开玩。",
      lead: "Tiltroom 当前正通过 Apple TestFlight 免费开放公测，后续将正式登陆 App Store。3 步即可装进你的手表：",
      steps: [
        {
          step: "01",
          title: "在 iPhone 安装 TestFlight",
          desc: "如尚未安装，请先在 App Store 免费下载 Apple 官方 TestFlight 应用。",
        },
        {
          step: "02",
          title: "打开 Tiltroom 邀请链接",
          desc: "点击本页「加入 TestFlight」按钮，或用 iPhone 相机直接扫描右侧二维码。",
        },
        {
          step: "03",
          title: "直接安装到 Apple Watch",
          desc: "作为 Watch-only 独立应用，确认接受测试后即可自动推送到你的手表开玩。",
        },
      ],
      openInvite: "打开 TestFlight 邀请链接",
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
      levelStatus: (id, total, name) => `第 ${id} / ${total} 关 · ${name}`,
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
      levelTitle: (id, name, par) => `第 ${id} 关 · ${name}（标准 ${par} 步）`,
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
      allCleared: (total) => `全部 ${total} 关通关！`,
      aimFirst: "先倾腕瞄准",
      hintExpanded: "直接滑动表盘，或点顶栏陀螺仪按钮",
      hintDefault: "拖动陀螺仪或直接滑动表盘",
    },
  },
  legal: {
    backHome: "返回 Tiltroom 首页",
    privacy: {
      badge: "零数据收集",
      title: "隐私政策",
      updatedMeta: (appName, bundleId) =>
        `更新日期：2026 年 11 月 · 适用应用：${appName}（Bundle ID：${bundleId}）`,
      sections: [
        {
          heading: "1. 我们不收集任何个人数据",
          body: "Tiltroom 是一款纯本地运行的 Apple Watch 独立应用（Watch-only）。应用不包含用户注册、登录系统，不接入任何第三方广告或统计分析 SDK，也不会收集、存储或上传您的姓名、邮箱、设备标识符、位置信息或使用行为数据。",
        },
        {
          heading: "2. 传感器与本地存档说明",
          body: "游戏运行期间仅在设备本地实时读取 Apple Watch 的运动重力方向，用于计算「重力快门」的瞄准角度；传感器数据不会被记录、持久化或发送至任何服务器。您的关卡进度与最佳步数仅保存在手表本地存储中，卸载应用后即随系统自动删除。",
        },
        {
          heading: "3. TestFlight 与 Apple 系统诊断",
          body: "在 TestFlight 公测期间，若您主动选择通过 Apple TestFlight 提交崩溃日志或文字反馈，相关数据的处理遵循 Apple 的隐私政策与 TestFlight 服务条款。",
        },
      ],
      contactHeading: "4. 联系我们",
      contactBeforeLink: "如您对本隐私政策有任何疑问，请通过 ",
      contactAfterLink: " 与开发者联系。",
    },
    terms: {
      badge: "使用条款",
      title: "用户协议",
      updatedMeta: (appName, bundleId) =>
        `更新日期：2026 年 11 月 · 适用应用：${appName}（${bundleId}）`,
      sections: [
        {
          heading: "1. 授权范围",
          body: "Tiltroom 通过 Apple TestFlight 及未来的 App Store 向您提供面向 Apple Watch 的个人非商业使用许可。您同意遵守 Apple 媒体服务条款与相关平台规范。",
        },
        {
          heading: "2. 公测版本说明",
          body: "当前通过 TestFlight 分发的版本属于公测版本，关卡设计、交互细节与视觉表现可能随迭代调整。本地进度在版本升级过程中通常保留，但不对测试版本的数据永久性作绝对保证。",
        },
        {
          heading: "3. 使用安全提示",
          body: "请勿在驾驶、骑行或需要集中注意力的行进场景下游玩本游戏。",
        },
        {
          heading: "4. 知识产权与协议变更",
          body: "Tiltroom 的关卡设计、界面视觉、文案与代码受相关知识产权法律保护。我们可能在必要时更新本协议并在本页公布最新生效日期。",
        },
      ],
    },
    support: {
      badge: "技术支持",
      title: "支持与常见问题",
      subtitle: (appName) =>
        `关于 ${appName} 的安装、操控体验与问题反馈渠道。`,
      faqHeading: "常见问题（FAQ）",
      faqs: [
        {
          q: "如何将 Tiltroom 安装到 Apple Watch？",
          a: "请先在已配对的 iPhone 上安装 Apple 官方 TestFlight，点击本网站上的 TestFlight 邀请链接接受测试。作为 Watch-only 独立应用，接受后系统会自动将其安装到你的 Apple Watch（也可在 iPhone 的 TestFlight → Tiltroom 中开启「在 Apple Watch 上显示 App」）。",
        },
        {
          q: "为什么手腕放平时点表盘没有反应？",
          a: "这是「重力快门」的防误触保护。请先稍微侧腕（左右翻腕或轻仰/轻垂），直到表盘边缘亮起金色方向指示，再轻点表盘触发滑落。你也可以直接在表盘上向四向滑动（Swipe）作为替代操作。",
        },
        {
          q: "卸载或更换手表后，关卡进度会同步吗？",
          a: "当前 v1 版本为纯手表本地存档，不包含云同步与账号系统。卸载应用会清除本地通关记录与最佳步数。",
        },
        {
          q: "遇到 Bug 或有关卡建议如何反馈？",
          a: "欢迎直接前往 GitHub Issues 提交问题报告，或在 TestFlight 应用内使用「发送反馈」功能附带截图与 watchOS 版本号。",
        },
      ],
      feedbackHeading: "提交问题或功能建议",
      feedbackDesc:
        "请前往 GitHub Issues 反馈，建议附上 Apple Watch 型号与 watchOS 版本。",
      feedbackButton: "前往 GitHub Issues",
    },
  },
};

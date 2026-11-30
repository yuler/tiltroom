import { APP_META, SITE_LINKS } from "@/lib/constants";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export const legalUpdated = "生效日期：2026 年 11 月 30 日";

export const privacyLead = `${APP_META.name} 是一款只在 Apple Watch 上运行的解谜游戏。我们不收集、不上传、不出售任何个人数据。`;

export const privacySections: LegalSection[] = [
  {
    heading: "1. 不收集个人数据",
    paragraphs: [
      "应用没有注册和登录，没有广告，没有统计或崩溃上报 SDK，也没有我们自己的服务器。我们不会收集姓名、邮箱、设备标识、位置、健康数据或游玩行为。",
    ],
  },
  {
    heading: "2. 只留在手表上的信息",
    paragraphs: [
      "游玩时，手表会读取手腕倾角，用来瞄准重力方向。这些读数只在当下使用，不写入存档，也不离开设备。",
      "通关进度和最佳步数保存在手表本地。卸载应用后，这些记录随应用一并删除，不会同步到 iPhone 或其他手表。",
    ],
  },
  {
    heading: "3. Apple 与你主动发来的内容",
    paragraphs: [
      "从 App Store 下载和安装由 Apple 处理。我们接触不到你的 Apple 账号、付款信息或下载记录。",
      `如果你写邮件到 ${SITE_LINKS.supportEmail}，或在 GitHub Issues 留言，我们只会看到你主动发来的内容，并用它回复你。`,
    ],
  },
  {
    heading: "4. 本政策的范围",
    paragraphs: [
      "本政策说明 Tiltroom 应用本身。网站只提供产品说明、隐私政策、用户协议和支持页面，不要求注册。",
    ],
  },
];

export const termsLead = `下载或使用 ${APP_META.name}，即表示你同意以下条款。本条款与 Apple 标准许可应用程序最终用户许可协议（Standard EULA）一起适用。`;

export const termsSections: LegalSection[] = [
  {
    heading: "1. 许可",
    paragraphs: [
      `${APP_META.name} 通过 App Store 提供，授权你在自己的 Apple Watch 上作个人、非商业使用。应用免费，没有内购，也没有订阅。`,
      "这是 Watch-only 应用。iPhone 上没有可玩的界面，安装后在配对的 Apple Watch 上打开。",
    ],
  },
  {
    heading: "2. 本地进度",
    paragraphs: [
      "通关记录和最佳步数只保存在当前手表上。卸载应用、更换手表或清除本地数据后，进度不会自动恢复。",
    ],
  },
  {
    heading: "3. 使用安全",
    paragraphs: [
      "请不要在驾驶、骑行或需要注视道路的时候游玩。",
    ],
  },
  {
    heading: "4. 知识产权",
    paragraphs: [
      "关卡、界面、文案和代码归开发者所有。未经许可，不要复制或再分发应用内容。",
    ],
  },
  {
    heading: "5. 版本",
    paragraphs: [
      "App Store 上的版本是正式版。TestFlight 上的构建是预览，关卡和操作可能还会调整，本地进度也不作永久保证。",
    ],
  },
];

export const supportLead =
  "Tiltroom 是 Apple Watch 上的倾斜解谜。侧腕瞄准重力方向，再按下快门，弹珠和木箱会沿这个方向滑到撞墙停下。一共 100 关。不需要单独的 iPhone 应用，也不需要账号。";

export const supportFaqs: { q: string; a: string }[] = [
  {
    q: "怎样装到 Apple Watch？",
    a: "用已经配对的 iPhone 打开 App Store，获取 Tiltroom。它是 Watch-only 应用，会装到 Apple Watch 上，iPhone 里没有游戏界面。手表需要 watchOS 10 或更高版本。公测期间也可以从本站的 TestFlight 链接安装。",
  },
  {
    q: "怎样操作重力快门？",
    a: "先把腕侧向一边，表盘边缘出现方向后再轻点表盘。手腕放平时点屏幕不会触发，这是防误触。也可以在表盘上向四个方向滑动，或转动表冠来选方向。弹珠滑过钥匙就会拾取并打开门；滑进黑洞则本关失败；木箱可以挡路，也可以推进洞里。",
  },
  {
    q: "进度会同步到另一块手表吗？",
    a: "不会。通关和最佳步数只存在这块手表上。卸载应用会清掉这些记录。",
  },
  {
    q: "应用会收集数据吗？",
    a: "不会。手腕倾角只在手表上用来瞄准，不上传。详见隐私政策。",
  },
  {
    q: "如何反馈问题？",
    a: `请发邮件到 ${SITE_LINKS.supportEmail}，或到 GitHub Issues 留言。请写上 Apple Watch 型号和 watchOS 版本。`,
  },
];

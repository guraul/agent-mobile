# modules/components.md —— 组件库

> 最后更新: 2026-12-07 | commit: `af6b1d0`
> 覆盖路径: `agent-mobile-app/src/components/index.ts`, `agent-mobile-app/src/components/primitives/**`, `agent-mobile-app/src/components/feedback/**`, `agent-mobile-app/src/components/navigation/**`, `agent-mobile-app/src/components/PlaceholderScreen.tsx`, `agent-mobile-app/src/i18n/**`, `agent-mobile-app/src/i18n/README.md`, `agent-mobile-app/src/theme/**`
> 上一版：2026-12-06 · commit：`7721f6c`

## 模块职责

可复用 UI 组件，分三类：基础原语（primitives）、状态反馈（feedback）、导航/容器（navigation）。统一出口 `src/components/index.ts`。

## 入口文件

`agent-mobile-app/src/components/index.ts`（barrel，导出全部组件与类型）

## 关键文件清单

| 文件路径 | 职责 |
|---|---|
| `src/components/primitives/Box.tsx` | 布局容器（padding/margin/gap 封装） |
| `src/components/primitives/Text.tsx` | 文本（variant 映射 theme.typography） |
| `src/components/primitives/Button.tsx` | 按钮（variant: primary/secondary/ghost） |
| `src/components/primitives/IconButton.tsx` | 图标按钮 |
| `src/components/primitives/Icon.tsx` | 图标包装（color/size token） |
| `src/components/primitives/Input.tsx` | 输入框 |
| `src/components/primitives/SearchInput.tsx` | 搜索输入框 |
| `src/components/primitives/Card.tsx` | 卡片容器（padding 档位） |
| `src/components/feedback/StatusDot.tsx` | 状态点（status + 尺寸 + pulse 动画；导出 `StatusType`） |
| `src/components/feedback/StatusPill.tsx` | 状态胶囊 |
| `src/components/feedback/StatusCallout.tsx` | 状态呼出块 |
| `src/components/navigation/ScreenHeader.tsx` | 页面顶栏（title + 左右图标） |
| `src/components/navigation/BottomTabBar.tsx` | 底部 tab 栏（导出 `TabConfig`） |
| `src/components/navigation/EventItem.tsx` | 事件流条目（Pulse 专用） |
| `src/components/navigation/BottomSheet.tsx` | 底部/全屏 sheet（visible/onClose/fullScreen） |
| `src/components/PlaceholderScreen.tsx` | 占位页（"Coming soon"） |

## 对外暴露的接口/导出

全部经 `src/components/index.ts` 导出，主要签名：

- `BottomSheetProps`: `{ visible: boolean; onClose: () => void; fullScreen?: boolean; children; testID?: string }`
- `EventItemProps`: `{ type; title; summary; status: StatusType; statusLabel; onPress?; testID? }`
- `StatusType`: `"running" | "idle" | "success" | "error" | "warning"`
- `Button` 变体：`"primary" | "secondary" | "ghost"`

## 依赖关系

- 依赖：`src/theme/`（colors、spacing、radius、motion、typography）与 `src/theme/light.ts`（浅色命名空间，pulse 组件用）
- 被依赖：所有页面（`app/index.tsx`、`talk.tsx`、`assignments/*`、`attention/[id].tsx`、`kb/doc.tsx`）及 `components/pulse/`
- 组件间：navigation 组件内部使用 primitives（如 EventItem 用 Box/Text/StatusPill）

## pulse 浅色组件（2026-09-28 RN 迁移 epic #7，基准 pulseB*.html）

浅色页面专用，**深路径 import**（`@/components/pulse/Xxx`，不入 barrel）；全部样式走 `theme/light.ts`；与暗色旧组件并存（D1），旧组件待后续批次（talk/assignments/kb 迁移）后删。

| 文件 | 内容 |
|---|---|
| `pulse/LightAtoms.tsx` | LightChip（neutral/review/discuss）/ LightTextAction（+quiet）/ LightDot / LightStatusPill / LightPresenceDot（呼吸点，Reduce Motion 兼容；Header 唯一发光元素）/ LightPrimaryButton（紫渐变）/ LightDock（variant: dark/gradient + leading 弱化动作位） |
| `pulse/LightSheet.tsx` | 浅色 sheet 原语（scrim + 白卡顶圆角 28 + handle）；动画照搬 BottomSheet web 兼容实现（useNativeDriver:false + visible gate） |
| `pulse/DetailSheet.tsx` | 重做：挂 LightSheet；只读语义不变（Discuss 唯一出口，chip review） |
| `pulse/FundSheet.tsx` / `pulse/ListSheet.tsx` | 挂 LightSheet；fund-row 红涨绿跌；ListSheet 滚动 max-h 460 |
| `pulse/FeaturedItem.tsx` | 整卡 Pressable → /attention/[id]（D10：删 lead/tile/chips，Bell #D97706） |
| `pulse/SupportingList.tsx` | In motion 绿卡（四组合流，schedule* 偏移 token）；props 兼容（ListSheet 溢出复用） |
| `pulse/PulseNoticed.tsx` | ghost 卡行浅色（style 透传 divider） |
| `pulse/ActivitySheet.tsx` | 「她最近做了什么」只读审计 sheet：Settings 入口（7 天）/ Pulse 顶部一句话入口（`days=1`「今天」，本地日界过滤）。摘要一行 / 相对时间+标题+outcome chip（已命中/已检视/失败）/ 空态一句话 / 失败态「暂时读不到记录」+重试。暗色 `theme` token + 旧 BottomSheet；**无授权/撤销/重跑按钮**；取数走 `services/activity/client.fetchAgentActivity`（`GET /api/product/agent-activity`） |
| `pulse/TodayDigest.tsx` | Pulse 顶部一句话「她今天替你做了什么」（Tier1 先做后报，纯只读）：文案由 `services/activity/digest.buildTodayDigest` 判定（failed > matched > 全正常）；无数据/页满截断/失败均不渲染，AppState active 刷新，失败最多重试 1 次 |
| `pulse/ContinueThreads.tsx` | 「接着上次聊」区块（点击恢复原会话；显示「多久之前」） |
| `pulse/MarketGroupItem.tsx` | market 同域提醒合并后的分组行 |
| `pulse/SettingsSheet.tsx` / `KnowledgeSheet.tsx` / `MemorySheet.tsx` | 设置 / KB 检索 / 记忆（**仍用 `navigation/BottomSheet`**，未迁 LightSheet） |
| `pulse/AIComposer.tsx` / `ThinkingDots.tsx` / `ContextChip.tsx` / `PressableScale.tsx` / `ConversationMessage.tsx` / `NoticedListSheet.tsx` | 输入区、思考点、上下文 chip、按压缩放、会话消息、Noticed 列表 |
| `theme/companion/**` | Companion 专用**暗色** token（colors/motion/spacing/surfaces/typography）；现仅由 pulse 下遗留组件使用，**新代码不要再引**；浅色唯一来源是 `theme/light.ts` |
| 旧组件保留 | ActionChips / ConversationEntry / AIOrb / AIStatus / 旧 BottomSheet（部分 sheet 仍用）——待后续批次删 |

**暗色 legacy（不在上面的浅色小节）**：`pulse/BoundariesSheet.tsx`（自主边界 + Nightly retry / 积压阈值两个可写控件）、`pulse/CalendarSheet.tsx`（ICS 录入/删除）——样式走 `theme`（legacy `colors`）+ `navigation/BottomSheet`。

## i18n（`src/i18n/`，第 0 期建能力 / 第 1–3 期迁移完成）

零依赖的类型化字典：默认 `en`、`zh` 用 `satisfies` 强制补齐全部 key；`t(key, vars)` 支持 `{name}` 插值与 `_one`/`_other` 复数，`useLocale()` 订阅切换。

**已迁移**（三期基线 258 条：第 1 期 Pulse / Attention / 各 sheet 102 条；第 2 期 chat / chatcode 面板与 legacy 聊天壳 99 条 `chat.*`；第 3 期 service 层拼句与回执 57 条，`assignment.card.*` / `assignment.command.*` / `handoff.card.*` / `handoff.target.*` / `command.failed` / `runtime.*`）。约定：组件顶部调 `useLocale()` 订阅、渲染期 `t()`；service 纯函数直接调 `t()`（locale 是模块级全局，无需 React）；`key` 命名 `<surface>.<component>.<key>`。

**后续增量**（三期之后的 PR 逐个加，不在上面的 258 里）：A2 最近的决定（`kb.decisions.*`，PR #208）、B1+ 续接相对时间（`pulse.continue.when.*` 带 `_one`/`_other` 复数，PR #209）、market 分组文案（`pulse.marketGroup.*`，#140）、#264 知识库暂停空态 **`pulse.knowledge.disabled.title` / `.body`**（en + zh；`/kb/doc` 已不再用它，现仅 KnowledgeSheet 关闭态 `knowledge-disabled` 用）、#268 未启用提示 **`pulse.knowledge.unconfigured`**（**2026-12-06 只改了值没加 key**：原「知识库 vault 未配置（LLM_WIKI_VAULT）」→「知识库暂未启用。」/ `"Knowledge base is off for now."`，`/kb/doc` 的 `kb-doc-disabled` 与 KnowledgeSheet 的 `knowledge-unconfigured` / `knowledge-decisions-unconfigured` 三处共用）。**2026-12-07 实测 `src/i18n/index.ts` 的 `en` / `zh` 各 372 条 key**（`MessageDict` 的 `satisfies` 强制两表同集，只改一边会类型报错）——改文案先对表数，别引用旧的 258；#268 后仍是 372。

**未迁移（残留）**：`SupportingList` 的分组/动作标签、`FeaturedItem` 的 `Review:` 无障碍文案、domain 标签（Market / Coding / Pulse）、`handoff-message.ts` 投喂给 agent 的首条消息（面向模型而非界面）。assignment 标题/记忆正文/项目名/用户数据**不进字典**（含服务端错误 message，原样透传，插值到回执里）。详见 `agent-mobile-app/src/i18n/README.md`。

- **BottomSheet/LightSheet web 坑同源**：RN Web 不桥接 `translateY` 插值到 DOM——隐藏必须 `{visible ? ... : null}` 条件渲染（两个 sheet 原语都已内建）。

## 修改注意事项

- **新组件必须补 barrel 导出**（components/index.ts），否则页面无法 `@/components` 引用。
- 组件只依赖 theme token，禁止硬编码颜色/间距（见 CONVENTIONS）。
- `StatusType` 定义在 StatusDot.tsx，多组件引用，改状态集合会波及 StatusDot/Pill/Callout、EventItem。
- **BottomSheet 在 web 上的隐藏靠条件渲染，不靠动画**：react-native-web 不桥接 `Animated` 插值 `transform: [{translateY}]` 到 DOM，`useNativeDriver` true/false 皆无效——`visible={false}` 时 sheet 仍以 `translateY(0)` 渲染、用不透明 `surface[3]` 覆盖屏幕（即"黑框"bug）。当前实现：`{visible ? <Animated.View/> : null}`（`src/components/navigation/BottomSheet.tsx`）。scrim 用 `opacity` 动画，web 下正常，无需条件渲染。代价：web 上无关闭滑出动画（原生端 open 仍有滑入）。
- BottomSheet `fullScreen` 模式无 padding，内容组件（ProjectChat header、ChatPanel 输入区）依赖自身 padding；加回 padding 会导致输入框/header 不贴边。

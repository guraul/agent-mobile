# modules/theme.md —— 设计 Token（暗色主题 + 浅色 light 命名空间）

> 最后更新: 2026-12-07 | commit: `af6b1d0`
> 覆盖路径: `agent-mobile-app/src/theme/**`, `agent-mobile-app/src/theme/companion/**`, `agent-mobile-app/src/components/pulse/**`, `agent-mobile-app/src/app/kb/doc.tsx`
> 上一版：2026-12-06 · commit：`7721f6c`

## ⚠️ 浅色 light 命名空间（2026-09-28，RN 迁移 epic #7 已完成 pulse 族/attention/登录）

pulseB 浅色皮肤（`docs/newdesign/html/pulseB*.html`）迁移引入**新旧共存**（D1）：

- **`src/theme/light.ts`**：`lightColors`（pulseB :root 全量收编 + 结构 rgba 色，31 键）、`lightTypography`（7-token 字阶 display 26/400 · pageTitle 24/700 · title 17/700 · body 15/400 · bodyStrong 15/600 · caption 12/400 · label 12/600，lineHeight 显式整数；绿卡偏移 3 键 scheduleLabel 11.5 / scheduleTitle 14 / scheduleMeta 11.5——有意偏离 7-token 照抄 mock）、`lightSpacing` / `lightRadius` / `lightSizes` / `lightGradient`（紫渐变 135deg 三段）/ `lightShadows`（sheetUp）+ 聚合对象 `light`。**零 react-native 依赖**（纯数据，vitest 可直接加载；不写 fontFamily——RN Text 默认系统字体即 mock 系统栈）。
- **`Text` primitive**：`variant` / `color` 扩展 `light*` 前缀键（10 variant / 21 color），旧键完全兼容；内部按前缀查 light 表。
- **已切换页面**（PR #16-#23）：Pulse 首页族（含三 sheet、登录 gate `/login`）、`/attention/[id]` 详情。**未切换**（仍用暗色 `theme/companion`）：talk / assignments / kb / chatcode——**旧值不可删**，待后续批次迁移后清理（epic 收尾清单挂起项：删旧 token、删首页旧齿轮，均依赖 chat 侧就绪）。
- **红线**：浅色页面颜色/字号/间距/圆角一律取自 `light.ts`，禁止硬编码；勿动暗色旧值。
- 单测：`src/theme/light.test.ts`（字阶完整性 / lineHeight 规则 / 色值快照 / 刻度 / 渐变 / 阴影）。

## 模块职责

全部视觉令牌：颜色、字体、间距、圆角、动效、图标、阴影。暗色系（canvas `#0B0A10`）。
视觉语言来源：Showcase2（Strategy B：语言进 theme/components，非整体拷贝）。原 `showcase2/SHOWCASE2_VISUAL_SPEC.md` 已随目录删除，需要时查 git 历史。

## 入口文件

`agent-mobile-app/src/theme/index.ts`（统一聚合，导出 `theme` 对象与各 token 类型）

## 关键文件清单

| 文件路径 | 内容 |
|---|---|
| `src/theme/colors.ts` | 颜色令牌（导出 `colors`、`Colors`） |
| `src/theme/typography.ts` | 字号/行高/字重（variant 体系；含 `hero` 33/700、`label` 12/600 字距 .6） |
| `src/theme/spacing.ts` | 间距刻度 |
| `src/theme/radius.ts` | 圆角刻度 |
| `src/theme/motion.ts` | 动效时长/缩放 |
| `src/theme/icons.ts` | 图标尺寸刻度 + `iconStroke`（线宽常量） |
| `src/theme/shadows.ts` | 阴影令牌 |

## 颜色令牌要点（colors.ts）

| 组 | 键 | 值（示例） |
|---|---|---|
| 画布 | `canvas` | `#0B0A10`（暗底） |
| 表面 | `surface.1/2/3` | `#15141D` / `#1B1A26` / `#221F2E` |
| 文本 | `ink` / `body` / `muted` / `disabled` | `#F4F3F8` / `#A9A6BB` / `#6F6C82` / `#55536B` |
| 强调 | `accent.default/bright/pressed/focus/subtle` | 紫罗兰 `#8B5CF6` / `#A78BFA` / `#6D3EF0` / `rgba(139,92,246,.4)` / `rgba(139,92,246,.14)` |
| 强调边框 | `accentBorder` | `rgba(139, 92, 246, 0.32)` |
| 描边 | `border.default/subtle/strong/focused/error/disabled` | `rgba(255,255,255,.10/.055/.16/...)` |
| 状态 | `status.running/idle/success/error/warning` + `fill.*` + `border.*` | running=`#F2B33D`、success=`#3DC98A`、error=`#E5484D`、warning=`#E8A13C` |
| 前景 | `onAccent` / `onInverse` / `onSurface3` | `#FFFFFF` / `#12101A` / `#F4F3F8` |

**语义色与强调色解耦**：accent 改为紫罗兰后，`status.*`（attention/success/error/warning）保持原值不动——
语义状态色不是品牌色，不随 accent 迁移（PRODUCTION_UI_MIGRATION_MAPPING §23）。

## 事实登记（2026-12-05 / 2026-12-06）：知识库空态零新增 token（#264 / #268）

`KB_READ_ENABLED=false` 的空态与 #268 的「未启用」提示**全部复用既有 token，`src/theme/**` 与 `src/theme/companion/**` 两次都零改动**（无新增颜色 / 字号 / 间距 / 圆角，`light.test.ts` 快照不受影响）：

| 位置 | 用到的既有 token |
|---|---|
| `components/pulse/KnowledgeSheet.tsx`（`testID=knowledge-disabled`，#264 关闭态） | 暗色 legacy `theme`：`Text variant="title"` + `color="ink"`、`Text variant="caption"` + `color="muted"`、`spacing.xxs`；容器仍是 `navigation/BottomSheet`（未迁 LightSheet，与该 sheet 其余形态一致） |
| `components/pulse/KnowledgeSheet.tsx`（`testID=knowledge-unconfigured` / `knowledge-decisions-unconfigured`，#268 未启用提示） | 同一张 caption 卡：`Text variant="caption"` + `color="muted"`（决定块位置那行外面是 `gap: spacing.xs` 的既有容器） |
| `app/kb/doc.tsx`（`testID=kb-doc-disabled`） | `Box padding="sm" backgroundColor="surface.1" rounded="md"` + `Text variant="caption" color="muted"`——与既有 `kb-doc-error` 卡同一套；**开关关（#264）与服务端未启用（#268）共用这一张卡** |

- 文案走 i18n（**不进 token 层**）：`/kb/doc` 与上面两处未启用提示用 `pulse.knowledge.unconfigured`（2026-12-06 改写值：「知识库暂未启用。」/ `"Knowledge base is off for now."`）；KnowledgeSheet 关闭态仍是 `pulse.knowledge.disabled.title` / `.body`。见 [modules/components.md](components.md) 的 i18n 节。
- 因此这两次**都没有**改 `colors.ts` / `light.ts` / `companion/**`，也没有产生新的语义色或发光元素；开关与边界见 [KB_BOUNDARY.md](../KB_BOUNDARY.md)。

## 对外暴露的接口/导出

- `colors`、`typography`、`spacing`、`radius`、`motion`、`iconSizes`、`iconStroke`、`shadows`
- 类型：`Colors`、`TypographyToken`、`TextStyleToken`、`TypographyStyle`、`SpacingToken`、`RadiusToken`、`Motion`、`IconSizeToken`、`ShadowToken`
- `theme`（聚合对象）+ `Theme` 类型
## 依赖关系

- 依赖：无（叶子模块）
- 被依赖：`src/components/**` 与所有页面、`components/pulse/`（Companion 视觉层）

## 修改注意事项

- **单一数据源**：改颜色只改 colors.ts；组件/页面一律经 import 使用，禁止写死色值。
  （迁移时已修掉 `Button.tsx` 内的写死 accent 色；`components/pulse/` 新组件全部走 token。）
- app.json 中另有应用级外观配置（`backgroundColor`、splash 背景、`userInterfaceStyle: "dark"`），改整体色调需两边同步。
- `iconStroke` 从 theme/icons.ts 导出（页面直接 `import { iconStroke } from "@/theme"`）。
- status 色与语义（running=进行中）被 StatusDot/Pill/Callout 与 SupportingRow 的 dot 色共用，改色表即全局生效。
- **Companion 组件硬约束**：发光元素只允许 `AIOrb` 一处；禁止新增会呼吸/发光的第二元素。

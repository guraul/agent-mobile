# modules/router.md —— 路由与应用壳

> 最后更新: 2026-12-07 | commit: `af6b1d0`
> 覆盖路径: `agent-mobile-app/src/app/**`, `agent-mobile-app/src/components/pulse/*Sheet.tsx`, `agent-mobile-app/src/services/conversation-kind.ts`, `agent-mobile-app/src/services/drawer-gesture.ts`, `agent-mobile-app/src/services/attention/talk.ts`, `agent-mobile-app/src/theme/**`, `agent-mobile-app/src/config/features.ts`
> 上一版：2026-12-06 · commit：`7721f6c`
> 上一版：2026-09-21 `feat/companion-ui-migration`（Companion UI Migration：单表面导航，取消 4-tab）

## 模块职责

Expo Router 文件路由：根 Stack（单表面 Companion 导航），承载全部页面注册。
Pulse 是唯一根界面；Talk / Attention / Responsibilities / Knowledge 是 contextual stack 路由；
Settings / Memory / Knowledge 检索以 contextual sheet 呈现（不再是 tab 页）。

## 入口文件

- `agent-mobile-app/src/app/_layout.tsx`（根，SafeAreaProvider + StatusBar(light) + Stack）

## 关键文件清单

| 文件路径 | 路由 | 内容 |
|---|---|---|
| `src/app/_layout.tsx` | — | SafeAreaProvider + StatusBar(light) + Stack（headerShown:false；web 端 fatal error 兜底屏） |
| `src/app/index.tsx` | `/` | **Pulse 根界面**（唯一表面）：Hero（问候+AI 文案+watching 行）/ Featured（≤1 attention）/ Supporting（≤4 行）/ Noticed（≤5）+ Conversation Entry + Settings 入口 |
| `src/app/talk.tsx` | `/talk` | Talk contextual stack（**双 chat 页分流入口**，见下节）：params sessionId/projectPath/attention/autoSendContext/autoContextText；runtime 不可用时呈现 orb header + 离线卡片（带返回） |
| `src/app/assignments.tsx` | `/assignments` | Responsibilities 列表（WATCHING 行 → FundSheet） |
| `src/app/assignments/[id].tsx` | `/assignments/[id]` | Responsibility 详情 |
| `src/app/attention/[id].tsx` | `/attention/[id]` | Attention 详情（evidence + 关联 assignment 只读投影） |
| `src/app/kb/doc.tsx` | `/kb/doc` | KB 文档阅读屏（params ref/title）；**两个关闭条件任一命中就渲染 `kb-doc-disabled` 未启用空态**（App 开关 `KB_READ_ENABLED=false` 时不发 `fetchKbDoc`；开关开着但 BFF 回 `configured:false` 也进同一张卡，#268），见下节 |
| `src/app/memory.tsx` | `/memory` | **Redirect → `/`**（legacy 兼容，避免旧深链 404） |
| `src/app/me.tsx` | `/me` | **Redirect → `/`**（legacy 兼容；配置能力迁入 SettingsSheet） |
| `src/app/+not-found.tsx` | 404 | expo-router 自动生成（未列，由模板提供） |

**已删除**：`src/app/(tabs)/` 整个目录（`_layout.tsx` / `index.tsx` / `talk.tsx` / `memory.tsx` / `me.tsx`）。
底部 tab bar 已不存在；`(tabs)/_layout.tsx` 的 Tab 配置随之废弃。

## 双 chat 页分流（/talk 单路由 → chat / chatcode 两壳，epic #35，2026-09-29）

**不拆 `/chat` + `/chatcode` 两条路由**（用户 2026-09-28 拍板 C1）。`/talk` 仍是唯一聊天路由，
进页后按会话 `directory` **运行时分流**到两个壳：

```
/talk ──(薄入口)──> talk.tsx 解析 session
                     │  resolveConversationKind(session.directory)   ← 纯函数 + 单测
                     ├─ "chat"     → ProjectChatZ（伴侣页）  标题 "Pulse — Chat"
                     │                 · 有 Layers 会话选择器
                     │                 · cream 底 + 白面板 + 双气泡 + peach 主行动作
                     │                 · 命令族回执 chip（#59；Duties/Projects 内白卡已退役）
                     └─ "chatcode" → ProjectChatZ（工作台壳）标题 "Pulse — Code Chat"
                                       · **默认绑项目最新 session**（resume-most-recent）；**无 Layers 入口**（#46 拍板「②不加」）
                                       · 工具折叠组 / thinking / diff 卡 / composer 两态 / 排队 chip
```

### 判据表（`src/services/conversation-kind.ts`）

| 会话 `directory` | kind | 壳 |
|---|---|---|
| 空 / 未设置 / `/`（裸进入、Direct Talk 默认） | `chat` | 伴侣页 |
| `MARKET_TALK_DIRECTORY` = `/root/project/homebase`（market 工作区：Attention market 域 / Suggested 会话） | `chat` | 伴侣页 |
| 其余任意真实代码仓库目录 | `chatcode` | 工作台 |

判据一句话：**对话的 subject 是不是需要真实操作的代码仓库？**

### 为什么判据放运行时（勿改回跳转前）

`directory` 是 **session 属性**，进页解析会话后才知道；跳转前（Pulse 侧）拿不到。
因此判据必须在运行时求值，`talk.tsx` 把 `kind` 传给 `ProjectChatZ`（标题按 kind 分流）。

### 会话切换导航（#34F 抽屉，2026-10-01 拍板 A 方案）

- **chat 侧**：header Layers 图标（aria-label "Switch session"）唤起 `SessionsDrawer`（自实现 drawer：cream 306px + 左缘 24px 热区右滑唤起 + 抽屉内拖拽关闭），**替代**原 LightSheet 会话选择器——列表/切换/新建同一份 listSessions 数据
- **chatcode 侧**：绑最新 session、**无 Layers 入口 / 无抽屉**（#46 拍板「②不加」，2026-10-16；回退 #59/PR #64 的短暂入口）
- 抽屉实现与三个手势坑见 `modules/chat.md` #34F 段；松手决策纯函数在 `src/services/drawer-gesture.ts`
**所有既有 route params（autoSendContext / autoContextText / attId / projectPath / subjectId / sessionId）全兼容，e2e 零改动。**

`MARKET_TALK_DIRECTORY` 常量原声明在 `services/attention/talk.ts`，为让判据文件零依赖可单测已收编到
`conversation-kind.ts`，`attention/talk.ts` 转为 re-export（勿重复声明）。

### 边界与已知限制

- chatcode 侧**不渲染 Layers 按钮**（#46 拍板「②不加」，2026-10-16；回退 #59/PR #64）；**边缘手势仍未挂**（`edgeGesture={kind !== "chatcode"}` 未动，真机手势验证移至 issue #100）。
- ~~内白卡（Duties/Projects）~~ 已退役（#59）；Assignment 命令的反馈回执 chip 与命令路由同在 `ChatPanelZ` 内，两壳共用。
- 两壳共享 `ChatPanelZ` / `MessageBubbleZ` 全部数据逻辑；分流只影响 header 形态与呈现。

细节（token / 卡片 / composer / 队列）见 [chat.md](chat.md)。

## 导航语义（Companion IA）

- Pulse 根界面不渲染 tab bar；唯一输入 affordance 是底部 Conversation Entry（胶囊输入 + 发送按钮），
  进入即 `/talk`（无既有 attention 上下文时）。
- Attention 动作路由：REVIEW → `/attention/[id]`；Discuss → `/talk`（带 attention 上下文）；Mark handled / Dismiss 在卡内完成。
- Settings / Memory / Knowledge / Fund 详情均为 **sheet**（`components/pulse/*Sheet.tsx`），挂在 `index.tsx`。
- `/talk` 是 stack 路由：关闭走 `router.back()`（无可返回时 `router.replace("/")`），
  离线/加载态 header 也带返回按钮（`talk-back`），不会把用户困在子页。
- `/talk` 内部按会话 directory 运行时分流到 chat / chatcode 两壳，**不新增路由**（见上节）。

## 知识库读取断开（2026-12-05，#264 / 2026-12-06，#268）对路由面的影响

**路由表零变化**：没有新增 / 删除 / 重命名任何 route，`/kb/doc` 与 Settings → Knowledge 入口都照旧，改的只是这两个入口的**渲染与取数**。

| 位置 | 关闭时 |
|---|---|
| `src/app/kb/doc.tsx`（`/kb/doc`） | **两个条件任一命中**都渲染 `testID=kb-doc-disabled` 卡（文案 `pulse.knowledge.unconfigured`）：① `KB_READ_ENABLED=false` → `load()` 开头短路，**不发 `fetchKbDoc`**；② 开关开着但 BFF 回 `configured:false` → `vaultOff` 置位。`loading` 初值 = `KB_READ_ENABLED`，关闭态**不闪一帧「Loading…」**（`kb-doc-loading` 不出现）；真异常在 catch 里先清 `vaultOff` 再置 error，**error 分支不会被空态遮蔽** |
| `components/pulse/KnowledgeSheet.tsx`（Settings → Knowledge sheet） | `KB_READ_ENABLED=false` → 整块短路成「知识库已暂停」（`testID=knowledge-disabled`），不发 `listKbDecisions` / `searchKb`；开关开着但 `configured:false`（#268）→ **不短路、不报错**，查询非空显示 `knowledge-unconfigured`、查询为空显示 `knowledge-decisions-unconfigured`（见 [pulse-stream.md](pulse-stream.md) 事实登记 2026-12-06） |

- 开关唯一来源：`agent-mobile-app/src/config/features.ts` 的 `KB_READ_ENABLED`（只有字符串 `"true"` 算开，默认关闭；构建期内联，改值要重新打包，不是线上热开关）。
- **`load()` 不在 effect 同步段改状态**（#269 lint 修复）：关闭分支直接 `return Promise.resolve()`，靠 `useState(KB_READ_ENABLED)` 初值收敛 loading；同步 `setState` 会触发级联渲染。
- 手动刷新（`/kb/doc` 的 `RefreshCw` → `reload()`）在关闭态同样空转（`reload()` 开头短路），不会绕过开关。
- 重连 = 设 `EXPO_PUBLIC_KB_READ_ENABLED=true` 重新构建；homebase 侧还要开 `KB_VAULT_READ_ENABLED`（否则仍走 `configured:false` 空态）。调用方、route params、e2e 一律不动。边界与盘点见 [KB_BOUNDARY.md](../KB_BOUNDARY.md)。

## 对外暴露的接口/导出

- 无程序化导出；仅默认导出布局组件。

## 依赖关系

- 依赖：expo-router、lucide-react-native、`src/theme`（colors/iconStroke）、各页面
- 被依赖：应用入口（`package.json` `"main": "expo-router/entry"`）

## 修改注意事项

- **新增页面**：在 `src/app/` 下建文件即注册路由；同时必须在 `_layout.tsx` 的 `<Stack.Screen>` 登记。
- **不要再建 tab**：IA 已冻结为单表面（PRODUCT_MODEL / PRODUCTION_UI_MIGRATION_MAPPING.md）；
  contextual 能力一律 sheet 或 stack push。
- expo 静态导出（web）按路由生成独立 HTML（`index.html` / `talk.html` / `memory.html` / `me.html` /
  `assignments.html` / `attention/[id].html` / `kb/doc.html`），`serve-static.mjs` 处理 `/`、无扩展名
  与动态段回退（`/attention/x` → `attention/[id].html`）。
- `/memory` `/me` 保留仅为旧深链兼容，不要再往里加功能。
- **勿新增 `/chat` 或 `/chatcode` 路由**：双页分流是单路由运行时分流（拍板 C1），拆路由会破坏
  route params 兼容性与 e2e 基线。新增聊天形态一律在 `ProjectChatZ`/`ChatPanelZ` 内按 `kind` 分支。
- **勿把 `resolveConversationKind` 的判据搬到跳转前**：`directory` 是 session 属性，Pulse 侧拿不到；
  前置判据会导致裸进入（无 directory）永远进不了 chatcode。
- **勿用删路由 / 拦截导航的方式实现知识库断开**：断开只在 `kb/doc.tsx` 与 `KnowledgeSheet` 内部短路取数与渲染
  （#264，开关 `src/config/features.ts`），路由与 route params 必须保持原样，否则重连要改回导航层。

# Agent Mobile 项目知识库 · 索引总览

> 最后更新: 2026-12-14 | commit: `d47d0cd`
> 覆盖路径: `agent-mobile-app/package.json`, `agent-mobile-app/app.json`, `agent-mobile-app/plugins/withNetworkSecurityConfig.js`, `agent-mobile-app/assets/certs/server-ca.pem`, `agent-mobile-app/src/app/_layout.tsx`, `agent-mobile-app/src/app/index.tsx`, `agent-mobile-app/src/components/index.ts`, `agent-mobile-app/src/services/opencode-client.ts`, `agent-mobile-app/src/theme/index.ts`, `deploy/**`
> 上一版：2026-11-18 · commit：`f9378ff`
> 上一版：2026-09-29 · **双 chat 页（epic #35）五项收官**：`/talk` 单路由 + 运行时 directory 判据分流到
> chat（伴侣页）/ chatcode（工作台壳）两形态，含命令族回执 chip（#59 起取代内白卡）、工具折叠组、thinking、
> diff 卡、composer 两态、排队队列。talk/assignments/kb 已全部浅色化。
> 上一版：2026-09-28 RN 浅色迁移 epic #7 主体完成（PR #16-#23），基准 `docs/pipeline/RN_MIGRATION_BRIEF.md`，决策 D1-D10。
> 聊天模块细节以 [modules/chat.md](modules/chat.md) 为准，分流判据以 [modules/router.md](modules/router.md) 为准。
> 维护：见 [CONVENTIONS.md](CONVENTIONS.md)「知识库维护约定」

## 文档导航

| 文档 | 内容 |
|---|---|
| `docs/knowledge-base/INDEX.md` | 全局认知、技术栈、仓库拓扑、模块地图 |
| `docs/knowledge-base/ARCHITECTURE.md` | 架构分层与数据流（BFF 中间层 + opencode） |
| `docs/knowledge-base/API.md` | 对外接口（BFF / opencode v1） |
| `docs/knowledge-base/DATA.md` | 数据位置与流动 |
| `docs/knowledge-base/OPERATIONS.md` | 构建 / 部署 / 预览 / 测试 / 环境变量 |
| `docs/knowledge-base/CONVENTIONS.md` | 编码约定、历史包袱、修改红线 |
| `docs/knowledge-base/modules/chat.md` | 聊天界面（气泡 / 打字机 / 弹窗 / 输入区） |
| `docs/knowledge-base/modules/components.md` | 组件库（primitives / feedback / navigation） |
| `docs/knowledge-base/modules/pulse-stream.md` | Pulse 首页（Hero / Featured / Supporting / sheets） |
| `docs/knowledge-base/modules/router.md` | 路由与页面分流 |
| `docs/knowledge-base/modules/services.md` | opencode 对接（REST / SSE / reducer / 状态机） |
| `docs/knowledge-base/modules/theme.md` | 主题与设计 token |

## 使用说明

| 场景 | 加载文档 |
|---|---|
| 第一次接触 / 全局定位 | 本文件 INDEX.md |
| 理解架构与数据流 | ARCHITECTURE.md |
| 改 Pulse 根界面（Hero/Featured/Supporting/Noticed/Entry/sheets） | modules/pulse-stream.md |
| 改聊天界面（Talk header/气泡/输入区） | modules/chat.md |
| 改 opencode 对接（REST/SSE/reducer/状态机） | modules/services.md |
| 改组件库 | modules/components.md |
| **加/改界面文案（i18n）** | `agent-mobile-app/src/i18n/`（零依赖 `t()`，默认 `en`；Pulse / Attention / sheets / chat / service 回执均已迁移，新文案三步见该目录 README） |
| 改颜色/字号/间距等 token | modules/theme.md |
| 改路由/新增页面 | modules/router.md |
| 查数据在哪 / 数据怎么流动 | DATA.md |
| 有没有对外接口 | API.md |
| 构建/部署/预览/测试 | OPERATIONS.md |
| **DSH 接入 OpenCode Go 订阅模型（provider 配置 / 404·400 排查 / 重启生效）** | OPERATIONS.md §DSH 接入 OpenCode Go |
| 改代码前的红线与坑 | CONVENTIONS.md |
| **产品语义（冻结基线）** | `docs/redesign/PRODUCT_MODEL.md` |
| **Companion UI 迁移锁定决策（D1-D9）** | `docs/redesign/archive/PRODUCTION_UI_MIGRATION_MAPPING.md` |
| **视觉语言参考（Strategy B 来源）** | Showcase2 已并入主应用并删除；原 `SHOWCASE2_VISUAL_SPEC.md` 见 git 历史 |
| **最终架构 / canonical / authority / 恢复语义** | `docs/redesign/FINAL_ARCHITECTURE.md` |
| **MVP 验收结论与 known gaps** | `docs/redesign/archive/MVP_ACCEPTANCE.md` |
| **Phase 9–13 设计与实现记录** | `docs/redesign/archive/PHASE{9,10,11,12,13}_*.md` |

## 项目定位

**Agent Mobile / Pulse** — 持久 AI 伴侣（persistent, Jarvis-like companion），当前 Agent Runtime 为 OpenCode（实现选择，非产品身份，PM §1/§34）。
当前形态（Companion UI Migration，2026-09-21）：Expo（SDK 57）应用；**单表面 IA**——Pulse 是唯一根界面（无 tab bar），
由 Header（orb+status+Settings）/ Hero / Featured（≤1 attention）/ Supporting（≤4 行，NEEDS YOU→SUGGESTED→RUNNING→MARKET）/
Noticed（≤5）+ 底部 Conversation Entry 组成；Talk / Attention 详情 / Responsibilities / KB 阅读是 contextual stack 路由；
Settings（连接/账号/BFF 地址/model 偏好）/ Memory / Knowledge / Fund 详情是 contextual sheet。
产品语义唯一来源 `docs/redesign/PRODUCT_MODEL.md`（冻结）；迁移锁定决策见 `docs/redesign/archive/PRODUCTION_UI_MIGRATION_MAPPING.md`。

## 核心功能清单

| 功能 | 所属模块 | 入口文件 |
|---|---|---|
| Pulse 根界面（Header/Hero/Featured ≤1/Supporting ≤4/Noticed ≤5/Conversation Entry；单表面无 tab） | pulse-stream | `agent-mobile-app/src/app/index.tsx` |
| AI 在场（orb/状态文字，唯一发光元素） | pulse-stream | `agent-mobile-app/src/components/pulse/AIOrb.tsx` + `AIStatus.tsx` |
| Featured / Supporting / Noticed 行组件 | pulse-stream | `agent-mobile-app/src/components/pulse/FeaturedItem.tsx` / `SupportingList.tsx` / `PulseNoticed.tsx`（动作原子 `ActionChips.tsx`） |
| 底部对话入口（胶囊 + 圆钮 Pressable → /talk，非 TextInput） | pulse-stream | `agent-mobile-app/src/components/pulse/ConversationEntry.tsx` |
| Contextual sheets（Settings/Memory/Knowledge/Fund/List/Detail） | pulse-stream | `agent-mobile-app/src/components/pulse/*Sheet.tsx` |
| 项目状态聚合（running/idle + SSE 实时） | pulse-stream | `agent-mobile-app/src/hooks/useProjectEvents.ts` |
| 基金行情订阅（L1 presentation：`/api/product/l1` + `/api/product/l1/stream`） | pulse-stream | `agent-mobile-app/src/hooks/useL1.ts` + `services/l1.ts` |
| 项目状态判定纯函数 | services | `agent-mobile-app/src/services/project-status.ts` |
| Settings sheet（连接与账号 / BFF 地址 / model 偏好 + model picker） | pulse-stream | `agent-mobile-app/src/components/pulse/SettingsSheet.tsx` |
| BFF 地址运行时覆盖（方案 C 重启生效，key `pulse_bff_url`） | services | `agent-mobile-app/src/services/bff-config.ts` + `config/opencode.ts getBaseUrl()` |
| BFF 在线探测 | services | `agent-mobile-app/src/services/bff-health.ts` |
| model 偏好（按 agent，key `pulse_model_pref_<agent>`） | services | `agent-mobile-app/src/services/model-prefs.ts` + `filter-models.ts` |
| Attention store（Pulse actionable 唯一来源，Phase 3） | services | `agent-mobile-app/src/services/attention/` + `hooks/useAttentions.ts` |
| Memory sheet（REMEMBERS 记忆 + forget） | pulse-stream | `agent-mobile-app/src/components/pulse/MemorySheet.tsx` + `services/memory/` |
| memx 记忆插件部署/诊断（注入通道、USER.md 落盘、kv 诊断查法） | opencode 侧 | `docs/knowledge-base/OPERATIONS.md` §memx v2 记忆插件 |
| Knowledge sheet（KB 检索 → `/kb/doc`） | pulse-stream | `agent-mobile-app/src/components/pulse/KnowledgeSheet.tsx` |
| **知识库边界 / llm-wiki 断开状态** | [KB_BOUNDARY.md](KB_BOUNDARY.md) | 读开关、写路径责任、盘点结论 |
| KB 文档阅读屏（`/kb/doc`；开关 `KB_READ_ENABLED=false` 或 BFF `configured:false` → `kb-doc-disabled` 未启用空态） | services | `agent-mobile-app/src/app/kb/doc.tsx` |
| Runtime presence（opencode 离线识别与诚实呈现） | services | `agent-mobile-app/src/services/runtime-presence.ts` |
| Responsibilities / Assignment 管理面 + 详情（授权/执行历史投影，revoke/repair/compensate） | services | `agent-mobile-app/src/app/assignments/` + `services/assignment/` |
| Attention 详情屏（evidence + 关联 assignment 只读投影） | services | `agent-mobile-app/src/app/attention/[id].tsx` |
| L1 订阅（market + observation：Supporting MARKET 行 + Noticed） | services | `agent-mobile-app/src/services/l1.ts` + `hooks/useL1.ts` |
| Suggestion 数据面（proposal 只读投影 + product SSE + confirm/reject 转发） | services | `agent-mobile-app/src/services/proposal/` + `hooks/useSuggestions.ts` |
| 对话面板（下拉刷新/分页/滚动保持/输入/轮询兜底/agent+model切换/question+permission弹窗） | chat | `agent-mobile-app/src/components/chat/ChatPanel.tsx` |
| 消息气泡（user/text markdown + 错误 + StepChip 旁白） | chat | `agent-mobile-app/src/components/chat/MessageBubble.tsx` |
| 过程旁白（思考中/工具调用中） | chat | `agent-mobile-app/src/components/chat/StepChip.tsx` |
| OpenCode REST 客户端 | services | `agent-mobile-app/src/services/opencode-client.ts` |
| SSE 事件流订阅（rAF 批量 + 指数退避） | services | `agent-mobile-app/src/services/opencode-events.ts` |
| 消息增量更新 reducer | services | `agent-mobile-app/src/services/message-reducer.ts` |
| 消息 step 展开（OpenCodeMessage → DisplayStep） | services | `agent-mobile-app/src/services/message-merging.ts` |
| Talk contextual stack（薄入口；**单路由运行时按 directory 分流 chat/chatcode 两壳**；chat 侧 Layers 管 session；关闭回 Pulse） | router | `agent-mobile-app/src/app/talk.tsx` + `components/chat/zcode/` + `services/conversation-kind.ts` |
| Legacy 路由兼容（/memory /me → Redirect /） | router | `agent-mobile-app/src/app/memory.tsx` + `me.tsx` |
| 组件库（primitives/feedback/navigation + pulse） | components | `agent-mobile-app/src/components/index.ts` |
| 设计 token（暗色主题，紫罗兰 accent） | theme | `agent-mobile-app/src/theme/index.ts` |
| 双 chat 页分流判据（directory → chat/chatcode，纯函数） | router | `agent-mobile-app/src/services/conversation-kind.ts` |
| 命令族反馈回执 chip（Assignment 斜杠命令的留痕，反馈全文可多行；取代已退役的 Duties/Projects 内白卡） | chat | `agent-mobile-app/src/services/command-receipt.ts`（纯函数 + 单测）+ `ChatPanelZ.tsx`（`localSteps`）+ `zcode/MessageBubbleZ.tsx`（`kind === "receipt"` 渲染） |
| Web 静态预览服务（`serve-static.mjs`，端口见下） | ops | `agent-mobile-app/scripts/serve-static.mjs` |
| APK 下载服务（已退役；2026-11-05 起 9928 归财务后台） | ops | `test/download/pulse.apk`（历史） |
| E2E 测试（Playwright） | ops | `agent-mobile-app/scripts/e2e/pulse-e2e.mjs` |

## 技术栈表

| 类别 | 技术/库 | 版本 | 用途 |
|---|---|---|---|
| 框架 | Expo | ~57.0.11 | 应用骨架、构建（SDK 57） |
| 路由 | expo-router | ~57.0.11 | 文件路由（单表面 Stack，无 Tabs） |
| UI 框架 | React Native | 0.86.2 | 原生渲染 |
| 语言 | TypeScript | ~6.0.3 | 全量类型 |
| Web 渲染 | react-native-web | ~0.21.0 | web 导出/预览 |
| 图标 | lucide-react-native | ^1.31.0 | 全部图标 |
| 动画 | react-native-reanimated | 4.5.1 | BottomSheet 动画 |
| 手势 | react-native-gesture-handler | ~2.32.0 | 手势基础 |
| 安全区 | react-native-safe-area-context | ~5.7.0 | 刘海屏适配 |
| Markdown 渲染 | react-native-markdown-display | ^7.0.2 | 聊天气泡 markdown |
| 后端协议 | OpenCode Server v1 REST + SSE | — | 项目/会话/消息/权限 |
| 官方 SDK | @opencode-ai/sdk | ^1.18.15 | 协议参考（本项目自写 client） |
| 测试 | vitest | ^4.1.10 | 纯逻辑单元测试 |
| E2E | playwright-core | — | 浏览器端到端（复用 playwright-skill 依赖） |
| 构建(云) | eas-cli（EAS Build） | 21.x | Android APK/AAB（release 开 R8 压缩，APK ~18MB） |
| 打包压缩 | expo-build-properties（SDK 57 插件） | — | R8 minify + shrinkResources + bundleCompression + legacyPackaging（45MB → ~18MB，2026-12-13 #261） |
| 静态服务 | node:http（自写） | — | 9929 web 预览（生产，Caddy 443 对外） |

## 仓库拓扑

```
agent-mobile/                                  # git 根仓库
├── README.md / README_zh.md                   # 项目说明（英/中）
├── session.md                                 # 早期设计会话记录
├── test/                                      # ★ 临时测试脚本 + 测试结果（截图/日志）统一存放
├── docs/
│   ├── promptA.md                            # 知识库生成规范（模板）
│   ├── knowledge-base/                       # ★ 全部文档：设计规范 + 知识库
│   │   ├── INDEX.md / ARCHITECTURE.md / API.md / DATA.md / OPERATIONS.md / CONVENTIONS.md
│   │   ├── modules/{router,theme,components,pulse-stream,chat,services}.md
│   │   └── DESIGN*.md / REVIEW*.md / SHOWCASE*.md  # 历史设计/评审（仅参考）
│   └── redesign/                             # ★ MVP 语义与架构文档（PRODUCT_MODEL 冻结）
│       ├── PRODUCT_MODEL.md                  # 冻结产品语义基线（唯一语义来源）
│       ├── FINAL_ARCHITECTURE.md / BACKLOG.md / IMPLEMENTATION_MODEL.md / Warm_AI_Companion.md
│       └── archive/                          # 已完结阶段文档（PHASE{1,5,9..13}_*、审计/报告、迁移映射等）
├── test/                                     # 临时测试脚本/截图/日志（gitignore，不入库）
├── docs/pipeline/                            # ★ 交付 pipeline：README.md 手册 + PROGRESS.md 进度台账
├── scripts/pipeline/                         # ★ pipeline 入口（由 dsh-pipeline 生成，禁止手改）
├── docs/newdesign/                           # ★ 新设计文档与 HTML 视觉稿（用户活跃编辑中）
└── agent-mobile-app/                          # ★ 当前活跃的 Expo 应用
    ├── app.json / eas.json                    # EAS + 应用配置（plugins：expo-build-properties 压缩开关 + withNetworkSecurityConfig）
    ├── plugins/withNetworkSecurityConfig.js   # 构建期注入内置信任：拷证书到 res/raw + 生成 network_security_config.xml
    ├── package.json                           # 依赖（见技术栈表）
    ├── pnpm-workspace.yaml                    # 包源排除规则（非 workspace）
    ├── .env.local                             # 环境变量（未提交，见 OPERATIONS.md）
    ├── scripts/
    │   ├── serve-static.mjs                   # 静态服务器（gzip；PORT/BIND 可配，生产 127.0.0.1:9929，含 / 与 [id].html 回退）
    │   ├── e2e/pulse-e2e.mjs                  # Playwright E2E（含发消息）
    │   └── e2e/phase13-e2e.mjs                # Playwright E2E（Phase 13 链路）
    │   └── reset-project.js                   # create-expo-app 模板残留（可忽略）
    ├── assets/                                # 图标/启动图 + certs/server-ca.pem（公钥证书，仅构建期注入，私钥不入库）
    └── src/
        ├── app/_layout.tsx                    # 根 Stack（单表面：index/talk/assignments/attention/kb）
        ├── app/index.tsx                      # Pulse 根界面（Hero/Featured/Supporting/Noticed/Entry）
        ├── app/talk.tsx                       # Talk contextual stack
        ├── app/assignments/                   # Responsibilities 列表 + 详情
        ├── app/attention/[id].tsx             # Attention 详情
        ├── app/kb/doc.tsx                     # KB 文档阅读
        ├── app/login.tsx                      # 登录 gate（RN 迁移 #G）
        ├── app/memory.tsx / me.tsx            # legacy Redirect → /
        ├── config/opencode.ts                 # opencode 连接配置（env）
        ├── hooks/useProjectEvents.ts          # 项目事件聚合 hook
        ├── i18n/                              # 零依赖类型化字典（en 默认 / zh）
        ├── services/                          # ★ opencode REST/SSE/reducer/step展开/状态机；attention/assignment/proposal/memory/activity/agency 子域
        ├── components/                        # primitives/feedback/navigation/chat（含 zcode）/pulse + index.ts
        └── theme/                             # colors/typography/spacing/radius/motion/icons/shadows + light.ts + companion/**
```

> **静态服务端口现状**：`serve-9928.service` 是历史单元名，托管 **Pulse 静态站**（实际 `127.0.0.1:9929`，Caddy 443 对外）；`:9928` 端口归**财务后台**（Caddy 反代 BFF），与这个 unit 无关。重新部署 = 覆盖 dist + `systemctl restart serve-9928`。
> `agent-mobile-app/scripts/serve-static.mjs` 端口由 `PORT`/`BIND` 环境变量决定（默认 9928；生产 drop-in 设为 `127.0.0.1:9929`，由 Caddy 在 443 对外）；重新部署 = 覆盖 dist + `systemctl restart serve-9928`。

## 模块依赖关系

```
theme（无依赖，叶子）
  ↑
components（依赖 theme；含 pulse/ Companion 视觉层）
  ↑
services（opencode-client/events/reducer/merging/project-status/l1；无 UI 依赖）
  ↑
chat（ChatPanel/MessageBubble/StepChip/ProjectChatZ；依赖 components + services + theme）
  ↑
pulse-stream（index.tsx + hooks；依赖 components + chat + services + theme）
  ↑
router（app/_layout → index/talk/assignments/attention/kb，依赖全部）
  ↑
ops（serve-static.mjs / e2e；服务 dist/ 导出产物，与应用代码解耦）
```

## 数据流向总览

```
App（手机 / web）
  ├── REST → homebase BFF `/api/opencode/rest/*`（Bearer JWT）→ opencode 4096（Basic）
  ├── SSE  → homebase BFF `/api/opencode/stream`（Bearer JWT；BFF 做 v2→v1 翻译 + 缓冲合并）
  │     ├── → useProjectEvents → index.tsx（RUNNING 行）
  │     └── → ChatPanelZ → message-reducer（增量 patch）→ message-merging → MessageBubbleZ
  └── 发送消息：ChatPanelZ → sendMessageAsync（经 BFF）→ SSE 回流

homebase BFF（对外 `https://106.13.181.13`，经 Caddy；内部 `127.0.0.1:19234`），JWT，全部为 projection（canonical 在 BFF SQLite / memx / vault）：
  ├── /api/product/attention（snapshot）+ /api/product/stream（SSE：attention.* + proposal.*）→ services/attention → useAttentions → Featured + Supporting(NEEDS YOU)
  ├── /api/product/assignment-proposals（snapshot ?status=proposed，SSE proposal.*）→ services/proposal → useSuggestions → Supporting(SUGGESTED)
  ├── /api/product/l1 + /api/product/l1/stream（SSE 全帧）→ services/l1 → useL1 → Supporting(MARKET) + Noticed
  ├── /api/product/assignments(+detail/history/repair/compensate/revoke) → services/assignment → /assignments + FundSheet
  └── /api/product/memory + /api/product/kb/* → services/memory → MemorySheet / KnowledgeSheet
```

## 速查表

| 常见任务 | 涉及文件 |
|---|---|
| 新增/修改项目状态判定 | `agent-mobile-app/src/services/project-status.ts` + 测试 |
| 改 Pulse 界面（Hero/Featured/Supporting/Noticed/Entry/sheets） | `agent-mobile-app/src/app/index.tsx` + `src/components/pulse/` |
| 改项目聚合逻辑（轮询/SSE 事件处理） | `agent-mobile-app/src/hooks/useProjectEvents.ts` |
| 改聊天面板（输入/刷新/分页） | `agent-mobile-app/src/components/chat/ChatPanel.tsx` |
| 改 ZCode 风格聊天（header orb/气泡/输入区） | `agent-mobile-app/src/components/chat/zcode/`（fork 自 ChatPanel，双维护见 chat.md） |
| 改消息气泡（样式/工具折叠） | `agent-mobile-app/src/components/chat/MessageBubble.tsx` |
| 改项目→会话解析 | `agent-mobile-app/src/components/chat/ProjectChat.tsx` |
| 改 step 展开规则（过滤/顺序） | `agent-mobile-app/src/services/message-merging.ts` |
| 改 SSE 增量更新 | `agent-mobile-app/src/services/message-reducer.ts` |
| 新增 opencode 端点封装 | `agent-mobile-app/src/services/opencode-client.ts` |
| 改 SSE 订阅/重连 | `agent-mobile-app/src/services/opencode-events.ts` |
| 改基金行情订阅/跑马灯（L1） | `agent-mobile-app/src/services/l1.ts` + `hooks/useL1.ts` + `components/navigation/Marquee.tsx` |
| 改 BFF 地址（运行时切换，重启生效） | `agent-mobile-app/src/services/bff-config.ts`，消费方一律走 `config/opencode.ts getBaseUrl()` |
| 改 model 偏好 / Settings | `agent-mobile-app/src/components/pulse/SettingsSheet.tsx` + `services/model-prefs.ts`；ChatPanelZ 默认 pill 优先级 Settings 偏好 > server agent.model > FALLBACK_AGENTS |
| 改后端地址/账号 | `agent-mobile-app/.env.local`（EXPO_PUBLIC_OPENCODE_*） |
| 新增页面（ contextual stack route） | `agent-mobile-app/src/app/<name>.tsx` + 在 `_layout.tsx` 登记 `Stack.Screen` |
| 新增 contextual sheet | `agent-mobile-app/src/components/pulse/<X>Sheet.tsx` + 在 `index.tsx` 挂载 |
| 改颜色 | `agent-mobile-app/src/theme/colors.ts` |
| 知识库读取开关 / 「未启用」空态 | App 闸 `agent-mobile-app/src/config/features.ts`（`KB_READ_ENABLED`，默认关）；服务端闸由 `src/services/memory/client.ts` 的 `{configured,…}` 返回值承载（`fetchKbDoc`/`searchKb`/`listKbDecisions`）；边界与重连见 [KB_BOUNDARY.md](KB_BOUNDARY.md) |
| 新增组件 | `agent-mobile-app/src/components/<category>/xxx.tsx` + 在 index.ts 导出 |
| 跑单测 | `pnpm test`（vitest） |
| 跑 E2E | `pnpm e2e` / `pnpm e2e:nosend`（见 OPERATIONS.md） |
| 写临时测试脚本/存截图 | `agent-mobile/test/`（勿放 /tmp） |
| 排查 opencode 机制（auto compact 等） | 源码在 `/root/project/opencode-src`（仓库外，含 .git 历史） |
| 预览 web 版 | `pnpm exec expo export --platform web` + `scripts/serve-static.mjs`（生产由 `serve-9928.service` 托管在 `127.0.0.1:9929`，对外 `https://106.13.181.13`，见 OPERATIONS.md） |
| 打 APK | `build-apk` workflow（Actions → Run workflow，或打 tag `apk-*`）产出 artifact `pulse-apk-<sha>-<abi>`（见 OPERATIONS.md；本机不再需要 Android SDK / EAS） |
| 发布/分发 APK | 本机 `pnpm apk:publish`（取最近一次构建产物 → scp 到服务器 → 切 `pulse-latest.apk` 软链 → 留最近 5 个）；手机在财务后台 `https://106.13.181.13:9928/files` 下载（`apk-download-9928.service` 已退役） |
| 改应用元信息（包名/名称/主题色） | `agent-mobile-app/app.json` |
| 改打包压缩 / 内置信任自签证书 | `agent-mobile-app/app.json` 的 `expo.plugins`（`expo-build-properties.android` 四项压缩开关；`./plugins/withNetworkSecurityConfig` + `assets/certs/server-ca.pem`，默认只信任 `106.13.181.13`；换证书须重建 APK） |

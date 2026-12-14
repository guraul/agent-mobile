# DATA.md —— 数据查询指南

> 最后更新: 2026-12-14 | commit: `d47d0cd`
> 覆盖路径: `agent-mobile-app/app.json`, `agent-mobile-app/eas.json`, `agent-mobile-app/plugins/withNetworkSecurityConfig.js`, `agent-mobile-app/assets/certs/server-ca.pem`, `agent-mobile-app/src/config/opencode.ts`, `agent-mobile-app/src/services/message-merging.ts`, `agent-mobile-app/src/services/opencode-client.ts`, `agent-mobile-app/src/services/project-status.ts`, `agent-mobile-app/src/theme/colors.ts`

## 数据实体清单

| 实体 | 字段 | 存储位置 | 文件路径 |
|---|---|---|---|
| OpenCodeProject | id/worktree/vcs | OpenCode Server（REST /project） | 类型：`agent-mobile-app/src/services/opencode-client.ts` |
| OpenCodeSession | id/title/directory/agent/model/time/summary/cost | OpenCode Server（REST /session） | 同上 |
| OpenCodeMessage | info(id/role/sessionID/time)/parts[] | OpenCode Server（REST /session/{id}/message + SSE） | 同上 |
| ProjectEvent（聚合） | id/projectPath/name/status/statusLabel/summary/updated/sessionIDs | 运行时计算（useProjectEvents refs） | `agent-mobile-app/src/services/project-status.ts` |
| DisplayStep（展开后） | kind（user/text/reasoning/tool/toolGroup/receipt/assignmentCard/handoffCard/error）/id/text/tool/status/createdAt | 运行时计算（mergeMessages） | `agent-mobile-app/src/services/message-merging.ts` |
| 主题令牌 | colors/typography/spacing/radius/motion/icons/shadows | TS 常量 | `agent-mobile-app/src/theme/*.ts` |
| 应用配置 | name/slug/package/主题色 + plugins（`expo-build-properties` 压缩开关 / `withNetworkSecurityConfig`） | JSON | `agent-mobile-app/app.json` |
| 构建配置 | build profiles | JSON | `agent-mobile-app/eas.json` |
| 内置信任证书（仅公钥） | X.509 公钥证书（不含私钥） | 仓库 `assets/certs/` → 构建时拷入 Android `res/raw/server_ca.pem` | `agent-mobile-app/assets/certs/server-ca.pem`（由 `plugins/withNetworkSecurityConfig.js` 注入，只对 `106.13.181.13` 生效） |
| 连接参数 | baseUrl/username/password | `.env.local`（未提交） | `agent-mobile-app/src/config/opencode.ts` |

**应用无本地数据库**：项目/会话/消息数据全部由 OpenCode Server 提供（REST + SSE 流式增量）。

> **证书不是运行时数据**：`server-ca.pem` 只用于**构建期**给 Android 加信任锚（生成 `network_security_config.xml`），App 运行时不读写它；换证书必须重新构建 APK。

> **OpenCodeSession 形状归一（#115）**：生产 v2 的 session **没有顶层 `directory`**，目录只在 `location.directory`
> （`{"id":"ses_…","location":{"directory":"/root/project/x"}}`）。`opencode-client` 的 `getSession` /
> `listSessions` / `createSession` 三处返回值统一经 `services/session-mapper.ts toSession()` 归一
> （`location.directory ?? directory`，冲突以 v2 为准，两者都缺 → `undefined`）；调用方继续读 `s.directory`。
> 漏了归一 → `resolveConversationKind` 恒拿 `"/"` → 移交后仍停在 chat 伴侣壳。

### 客户端本地存储（AsyncStorage，`@react-native-async-storage/async-storage`）

| Key | 写入方 | 读取方 | 内容 |
|---|---|---|---|
| `pulse_opencode_token` | `auth.ts setToken/login` | `auth.ts getToken/loadToken` | BFF 签发的 JWT |
| `pulse_username` | `auth.ts setUsername/login` | `auth.ts getUsername`（Me 页展示） | 登录用户名 |
| `pulse_bff_url` | `bff-config.ts setRuntimeBaseUrl`（Me 页保存） | `bff-config.ts getRuntimeBaseUrl` → Pulse 启动设 `opencodeConfig.runtimeBaseUrl` | 自定义 BFF 地址（方案 C 重启生效） |
| `pulse_model_pref_<agent>` | `model-prefs.ts setModelPref`（Me 页选择） | `model-prefs.ts getModelPref/loadModelPrefs`（Me 页 + ChatPanel 默认 pill） | JSON `{providerID, modelID}` |

- 读取一律走 services 封装（`auth.ts`/`bff-config.ts`/`model-prefs.ts`），勿在组件里直接调 AsyncStorage。
- 除 Pulse 外的页面直开/刷新时，使用 token 的请求前必须先 `loadToken()`（见 services.md 注意事项）。

## 常见查询场景

| 我想查 X | 数据源 | 怎么查 |
|---|---|---|
| 项目列表（Pulse 首页） | REST `/project` | `opencodeClient.getProject()`，过滤 `id==="global"` |
| 某项目的全部会话 | REST `/session?directory=` | `opencodeClient.listSessions(projectPath)`（**必须带 directory**，不带只返回默认工作区） |
| 会话当前忙闲状态 | REST `/session/status` | `opencodeClient.getSessionStatus()`；**只含活跃会话**，其余按 idle 处理 |
| 会话最近一条消息时间 | REST `/session/{id}` | `getSession(id).time.updated`（状态判定的活跃度基准，勿用 project.time.updated） |
| 某会话最近 50 条消息 | REST `/session/{id}/message?limit=50` | `opencodeClient.listMessages(id, {limit:50})`；返回 **chronological（旧在前）** |
| 消息是否包含工具调用 | SSE / REST parts | `msg.parts` 中 `type==="tool"`（`state.status` / `state.input` / `state.title`） |
| 工具调用的结果文本在哪 | tool part 的 `state` | **v2 真机在 `state.content[]` 的 text part**（`{type,text}[]`，不是 `state.output`）；v1 旧形状 `state.output`（字符串）仍优先——`message-merging.ts` 的 `toolResultText()` 按「`output` 非空 → 用它，否则拼 `content[]`」取值，两形状都读不到就返回 `undefined`（输出面板/回执会是空，见 issue #83） |
| 某项目聚合状态 | 计算 | `determineProjectStatus()`（见 project-status.ts，running/idle 中性判定） |
| 状态有哪些取值 | `project-status.ts` | `ProjectStatus = "running" \| "idle"`（Phase 3 起：needs-you 只来自 Attention store，见 services/attention/） |
| 颜色值 | `agent-mobile-app/src/theme/colors.ts` | `colors.*` |
| 应用包名/名称 | `agent-mobile-app/app.json` | `expo.name` / `expo.android.package` |
| 打包压缩开关 / 证书注入 | `agent-mobile-app/app.json` | `expo.plugins` → `expo-build-properties.android`（minify/shrinkResources/bundleCompression/useLegacyPackaging）+ `./plugins/withNetworkSecurityConfig`（信任锚域名默认 `106.13.181.13`） |
| 构建 profile | `agent-mobile-app/eas.json` | `build.preview/production` |

## 数据变更链路

```
谁写入                    存在哪                         谁读取
────────────────────────────────────────────────────────────────
用户发消息 (prompt_async)  OpenCode Server (内存+磁盘)    ChatPanel (SSE + 全量刷新)
agent 回复 (SSE 流式)      OpenCode Server                message-reducer → mergeMessages → MessageBubble/StepChip
定时任务隐藏块 (#98)       模型回复正文（HTML 注释）        extractAssignmentCard（剥离）→ assignmentCard step → 确认卡
确认卡 [确认] (#98)        BFF /assignments/from-card      assignmentService（切片 1，homebase）→ 回执行情 chip
移交卡隐藏块 (#61)         模型回复正文（HTML 注释）        extractHandoffBlock（剥离）→ handoffCard step → 移交卡
移交卡 [移交] (#61)        BFF /api/product/handoffs       ChatPanelZ 编排：建 handoff → 建工程会话 → 首条消息 → consume → 跳 /talk
opencode serve 运行态      /session/status (活跃表)       useProjectEvents (30s 轮询 + SSE)
session CRUD               OpenCode Server                useProjectEvents / ProjectChat
开发者编辑                 theme/*.ts / app.json         组件与页面（import）
```

## 调试技巧

- 直接 curl 验证数据：`curl -u opencode:$PASS http://127.0.0.1:4096/session/ses_xxx/message?limit=5`（Basic auth）。
- SSE 事件流验证：`curl -N -u opencode:$PASS http://127.0.0.1:4096/global/event`（注意 `sync` 内部帧会被客户端过滤）。
- 消息顺序问题排查：先 curl 确认 API 返回顺序（**chronological**），再检查 reducer 插入与 mergeMessages 是否保持了该顺序。

> Phase 1-6 追加：产品层持久化在 BFF SQLite（product_events / attention_items / assignments / assignment_proposals，见 homebase 知识库 DATA.md）；Memory 投影来自 `~/.opencode`（memx canonical）；KB 检索来自 llm-wiki vault。手机端数据源：`services/attention/`（含 talk 会话解析）、`services/assignment/`（含 projection）、`services/proposal/`（v0.1.1）、`services/memory/`（含 fetchKbDoc）、`services/runtime-presence.ts`。
> **KB 读取的返回形状（2026-12-06 起）**：`fetchKbDoc(ref)` → `{configured, item}`（`configured:false` = 知识库未启用，`item:null`，**不是错误、不抛错**）；`searchKb` / `listKbDecisions` 同样返回 `{configured, …}`。查「知识库是不是开着」只看这个字段，别当接口故障。

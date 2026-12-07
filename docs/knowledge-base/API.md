# API.md —— 接口清单

> 最后更新: 2026-12-07 | commit: `af6b1d0`
> 覆盖路径: `agent-mobile-app/package.json`, `agent-mobile-app/pnpm-workspace.yaml`, `agent-mobile-app/src/services/opencode-client.ts`, `agent-mobile-app/src/services/opencode-events.ts`, `agent-mobile-app/src/services/busy-signal.ts`, `agent-mobile-app/src/services/auth.ts`
> 上一版：2026-11-18 · commit：`f9378ff`
> 上一版：2026-08-30 · commit：`d255c48`（补 /api/auth/logout 端点）

> ⚠️ **2026-10-11 E1：opencode v2 契约（权威实测，详见 issue #53 评论与 PR #15/#68）**——BFF 对外契约不变（`/api/opencode/rest/*`、`/api/opencode/stream`），BFF 内部完成 v1→v2 翻译：
> - **路径映射**（lib/opencode.ts mapUpstreamPath）：abort→interrupt、prompt_async→prompt、permissions/{pid}→permission/{pid}/reply、session/status→session/active、config/providers→provider、permission→permission/request，其余 `/api` 前缀；未命中走 v2 真 404（**v1 裸路径全不存在，SPA 兜底会返回假 200 HTML**）
> - **REST 全带 `{data:…}` 信封**（App client 统一解包）；消息列表仅元数据，content 在单条端点（`/api/session/{id}/message/{messageID}`），App 逐条拉取映射回 `{info,parts}`
> - **agent/model 建会话定**（`POST /api/session {location:{directory}, agent, model:{providerID,id}}`，prompt body 仅 `{text}`）；运行中切换 `POST /api/session/{id}/agent|model`
> - **事件流 `/api/event`**：帧 `{id,created?,type,location,data}`；**无 message.updated**（消息流=text.started 占位→delta→text.ended 落定→execution.*/resync 节流 refetch）；**delta 是 live-only、重连零重放**；question 机制改 form（form.created/replied/cancelled + session.form.*）；permission 字段 action/resources
> - **busy 白名单（App busy-signal.ts）**：activity=text/reasoning delta、tool.*、step.*、inbox.*、execution.started、text/reasoning.started、form.created；ended=execution.succeeded/failed/interrupted（+v1 兼容名）


## 结论

**手机端经 homebase BFF 访问 OpenCode Server（v1 协议）。** BFF 负责 JWT 认证、REST 转发、SSE 缓冲合并（打字机）、CORS。

- 网络层：手机端 → BFF（HTTP + JWT Bearer）；BFF → opencode（HTTP + Basic auth，强制覆盖）。
- 客户端：`src/services/opencode-client.ts` 封装 REST（BFF 前缀），`src/services/opencode-events.ts` 订阅 BFF stream。
- 数据来源：Pulse 首页展示真实项目状态（分组导航），点击项目进入真实对话（流式回复 + 打字机 + 工具调用折叠）。

## BFF 接口（homebase，手机端访问）

| 端点 | 方法 | 用途 | 认证 |
|---|---|---|---|
| `/api/auth/login` | POST | 登录，返回 `{success, token}`（JWT，1 天） | 无（用户名/密码） |
| `/api/auth/logout` | POST | 登出（BFF 清 `auth_token` cookie；JWT 无服务端吊销，手机端同时清本地 token/username） | Bearer JWT |
| `/api/opencode/rest/[...path]` | GET/POST/PATCH/DELETE | 转发到 opencode REST（`/project`、`/session`、`/config/providers` 等） | Bearer JWT |
| `/api/opencode/stream` | GET | SSE 事件流（`message.*`、`delta`、`session.*`、`permission.*`、`question.*`（`question.asked/replied/rejected`，v1 名）、`server.connected`、`stream.error`） | Bearer JWT |
| `/api/product/attention` | GET/POST | query `state/domain/...`；POST=405（创建只能经内部管道） | Attention 列表/405 | Bearer JWT |
| `/api/product/attention/:id/{handle,dismiss,engage}` | POST | `{artifactRef?}`/`{}`/`{sessionId}` | 生命周期迁移（PM §17） | Bearer JWT |
| `/api/product/attention/:id/renew` | POST | `{}` | 凭据到期事项「重发二维码」：服务端立即关闭当前 Attention + 推最新二维码到企业微信（10 分钟未扫 → 服务端新建一张）。App 侧只调用 + 本地视为已关闭；**依赖 homebase 片 1 先上线（未上线 → 404）** | Bearer JWT |
| `/api/product/stream` | GET | SSE：`attention.created/updated` + `proposal.created/updated`（Phase 13：连接时重放 open attention + proposed proposals；均为 presentation 变更通知，非 product_event） | Pulse 增量通道 | Bearer JWT |
| `/api/product/l1` | GET | L1 snapshot（只读；无 lifecycle；stale/收盘返回 `items: []`） | L1 presentation 快照 | Bearer JWT |
| `/api/product/l1/stream` | GET | SSE：`l1.updated`（每帧全量替换当前生效 statements） | L1 presentation 增量 | Bearer JWT |
| `/api/product/assignments` | GET/POST | query `state/domain`；POST=405 | Assignment 列表/405（激活必须经 proposals） | Bearer JWT |
| `/api/product/assignments/:id` | GET/POST(revoke 另路由) | — | 单条（含 trigger/provenance） | Bearer JWT |
| `/api/product/assignments/:id/revoke` | POST | `{}` 幂等 | Active→Revoked | Bearer JWT |
| `/api/product/assignment-proposals` | GET/POST | GET `?status=`（Phase 13 Suggested 数据源：`?status=proposed`）；POST 结构化提案（matrix 把关） | `{items}` / `{proposal, confirmation, assignment?}` | Bearer JWT |
| `/api/product/assignment-proposals/:id/{confirm,reject}` | POST | `{}` | activation moment / 拒绝（重复/已终态 → 409；Pulse Suggested 的 Confirm/Reject 调用此入口） | Bearer JWT |
| `/api/product/memory` | GET/POST | includeDeprecated?；POST=405 | Memory 投影（canonical=memx） | Bearer JWT |
| `/api/product/memory/:id` | GET/DELETE | DELETE=`{reason?}` | 详情 / Forget（.trash 或弃用标记） | Bearer JWT |
| `/api/product/kb/search` | GET | `q, limit?` | vault 全文检索（rg）。**默认断开**：`KB_VAULT_READ_ENABLED` 未开时返回 `{configured:false,hits:[]}`（不是错误，App 显示「未启用」空态） | Bearer JWT |
| `/api/product/kb/doc/<ref>` | GET | vault-relative ref | 受限文档读取（v0.1.1 起 mobile KB 阅读屏消费）。默认断开时 → `{configured:false,item:null}` | Bearer JWT |
| `/api/product/kb/raw-ideas` | POST | — | **已停用**（homebase #206）：idea 改存 homebase `ideas` 表，本端点返回 **410** `{code:"ideas_moved",to:"/api/product/ideas"}` | Bearer JWT |
| `/api/product/external/ics-sources` | GET/POST | POST `{url,label?}`（https + `.ics`/`ical`，服务端复核） | `{items}`（url 打码，不含原始凭据）/ `{item}`（201） | Bearer JWT |
| `/api/product/external/ics-sources/:id` | DELETE | — | 删源并级联删缓存事件（`{ok,deleted,events}`；不存在 → 404 `not_found`） | Bearer JWT |

> `/api/events/stream` 已于 Phase 10 **删除**（L1 迁移到 `/api/product/l1` + `/api/product/l1/stream`；legacy `lib/events/*` 一并移除）。

**认证**：`Authorization: Bearer <JWT>`（`/api/auth/login` 签发）。401 → 手机端清 token + 显示登录横幅。
**CORS**：2026-11-05 起产品 App 由 Caddy 在 443 **同源**提供（页面与 `/api` 同一 origin），**不再依赖 CORS 允许列表**；旧列表 `http://…:9928`（`lib/cors.ts` `CORS_ORIGINS`）只对历史 http 入口有效。OPTIONS 预检返回 204 + CORS 头。
**443 入口路由**：Caddy 只把 `/api/*`、`/_next/*`、`/files/*`、`/files` 转给 BFF，其余交静态服务（`127.0.0.1:9929`）——所以能到 API 的路径就是这张表，新增对外路径前缀要同时改 `deploy/caddy/Caddyfile`（`@bff` 匹配器，`/files` 无斜杠形式是 2026-11-17 补的，见 #256）。
**BFF 环境变量**：`JWT_SECRET`、`ADMIN_USERNAME`、`ADMIN_PASSWORD`、`OPENCODE_USERNAME`、`OPENCODE_PASSWORD`、`OPENCODE_BASE_URL`（默认 `http://127.0.0.1:4096`）。

### stream 协议（打字机）

- 事件格式：`event: <type>\ndata: <JSON>\n\n`。
- **`delta` 事件**：`data = { type: "delta", properties: { sessionID, messageID, partID, field, text } }`——BFF 将 opencode 的 `message.part.updated` 按 **32ms 缓冲**合并后推送（`field` 恒为 `text`，`text` 为增量片段）。
- 心跳：每 10s 推送 `event: heartbeat`（防代理断连）。
- `?sessionID=` 查询参数：BFF 服务端过滤，只推送指定 session 的事件。
- 手机端 `subscribeToOpenCodeEvents(onEvent, onError?, sessionID?)` 消费；`applyPartDelta` 追加文本实现打字机。

## OpenCode Server 接口（v1，经 BFF 转发）

| 端点 | 方法 | 用途 | 客户端封装 |
|---|---|---|---|
| `/global/health` | GET | 健康检查（协议探测） | — |
| `/global/event` | GET | SSE 事件流（BFF 缓冲合并后转发） | `subscribeToOpenCodeEvents` |
| `/project` | GET | 项目列表（含 `agent-mobile`） | `opencodeClient.getProject` |
| `/session` | GET | 会话列表（可过滤 `?directory=…`） | `opencodeClient.listSessions` |
| `/session` | POST | 创建会话 | `opencodeClient.createSession` |
| `/session/{id}` | GET | 会话详情 | `opencodeClient.getSession` |
| `/session/{id}` | PATCH | 重命名会话 | `opencodeClient.renameSession` |
| `/session/{id}` | DELETE | 删除会话 | `opencodeClient.deleteSession` |
| `/session/status` | GET | 活跃会话状态表 `{sessionID: busy\|retry}`（只含活跃；可 `?directory=` 过滤） | `opencodeClient.getSessionStatus` |
| `/session/{id}/message` | GET | 消息列表（**chronological，旧在前**） | `opencodeClient.listMessages` |
| `/session/{id}/message` | POST | 发送消息（同步） | `opencodeClient.sendMessage` |
| `/session/{id}/prompt_async` | POST | 异步发送消息（流式） | `opencodeClient.sendMessageAsync` |
| `/session/{id}/permissions/{permissionID}/reply` | POST | 回复权限请求（body `{reply: once\|always\|reject, message?}`） | `opencodeClient.replyPermission(sessionID, requestID, reply, message?)` |
| `/session/{id}/abort` | POST | 中止执行 | `opencodeClient.abort` |
| `/config/providers` | GET | 模型/提供商列表（动态模型下拉） | `opencodeClient.listProviders` |
| `/agent` | GET | agent 列表（ChatPanel 加载 primary agent 的 model） | `opencodeClient.listAgents` |
| `/question` | GET | 待处理 question 请求列表（`{id, sessionID, questions[]}`，agent 等待回答） | `opencodeClient.listQuestions` |
| `/question/{requestID}/reply` | POST | 回答 question（body `{answers: string[][]}`，每问一答，answer 为选中 label 数组） | `opencodeClient.replyQuestion` |
| `/question/{requestID}/reject` | POST | 拒绝/跳过 question（避免 agent 永久等待） | `opencodeClient.rejectQuestion` |
| `/permission` | GET | 待处理权限请求列表（`{id, sessionID, permission, patterns, metadata}`，agent 等待授权）；SSE 不重放 `permission.asked`，打开聊天时靠它恢复 | `opencodeClient.listPermissions` |

> **权限回复只有 session 一条路径**：客户端唯一的 `replyPermission(sessionID, requestID, reply, message?)` 实现发
> `POST /session/{sessionID}/permissions/{requestID}/reply`（`ChatPanelZ` / `ChatPanel` 都传 `p.sessionID` + `p.id`）。
> 本表旧版曾并列一行 `POST /permission/{requestID}/reply`（且整表复制了两遍）——那是笔误，客户端没有这个调用。

**opencode 认证**：Basic auth（`OPENCODE_USERNAME`/`OPENCODE_PASSWORD`，BFF 侧环境变量）。**手机端不持有**。
**opencode 监听**：`--hostname 127.0.0.1`（仅 BFF 本机可达，公网不可直连）。
**事件流优化**：BFF 32ms 缓冲合并 delta；手机端 16ms rAF 批量分发 + 指数退避重连（250ms → ×2 → 上限 30s）。
**增量更新**：`message.updated` / `message.part.updated`（→ delta）事件触发纯函数 reducer（`src/services/message-reducer.ts`）增量 patch 消息列表，避免全量 reload。新消息按 `time.created` 插入（chronological 语义）。

## 应用内可扩展接口点（现状）

| 位置 | 现状 | 未来接入点 |
|---|---|---|
| ChatPanel Mic 按钮 | `alert("Voice input")` 占位 | 接入真实语音输入 |
| Pulse ScreenHeader Bell | `alert("Notifications")` 占位 | 通知列表 |
| `getGreeting()` 问候 | 按小时静态文案 | 个性化问候 |
| ProjectChat "New session" 空态 | createSession 后进聊天 | 会话管理（重命名/删除） |

## Web 静态服务（serve-static.mjs）

| 路径 | 方法 | 行为 |
|---|---|---|
| `/` | GET | 302 → `/pulse` |
| `/pulse` `/talk` `/memory` `/me` 等 | GET | 返回对应 `.html`（自动补扩展名） |
| `/_expo/static/**` | GET | 静态资源（JS/CSS，gzip 压缩） |
| 其他 | GET | 404 |

鉴权：无。**对外入口 `https://106.13.181.13`（443，经 Caddy；页面与 API 同源）**，静态服务内部监听 `127.0.0.1:9929`。**登录态由 BFF JWT 管理**（`pulse_opencode_token` localStorage）。
## Assignment（Phase 5，手机端最小接入）

`src/services/assignment/client.ts`：proposal/confirm/reject/revoke/list REST 封装 + 斜杠命令解析（纯函数，有测试）。
ChatPanelZ `send()` 前拦截（`parseAssignmentCommand`，只认 `/` 开头；解析不出就当普通消息发给 agent）：
`/assign fund <code> above-target|above <v>|below <v> [at HH:MM]`（market，恒需确认；缺 `at` 默认 14:50）、
`/assign remind <text> at HH:MM`（one-shot personal，低风险直接激活）、
`/confirm /reject /revoke /repair <prp_|asg_ id>`、`/run-now /skip <asg_ id>`（补偿动作，`kind:"compensate"`）、
`/assignments`（列出 active）——合计 **8 个 `AssignmentCommand` kind**，`client.test.ts` 有「所有命令 kind 有对应执行分支」类型哨兵。
命令不发给 Agent；执行结果经回执 chip（`kind:"receipt"` step）反馈。E2E：`pnpm e2e[:nosend]`（登录前置已内建）。

**出口② 定时任务确认卡（#98，切片 2 / 跨仓 #60）**：模型回复末尾输出隐藏块 `<!--assignment-card:{…}-->`
→ `services/assignment/card-payload.ts` 提取/校验/剥离 → `mergeMessages` 产出 `assignmentCard` step
→ 气泡内白卡（确认 / 补充）→ **`POST /api/product/assignments/from-card`**
body `{mode, responsibility, domain, trigger, sessionId?, instructionRef?}`
返回 `{activated, assignmentId?, duplicateOf?, proposalId, confirmation?}`。
⚠️ 该端点由**切片 1（homebase 仓）**实现，**上线晚于客户端 PR**（合并顺序：homebase 先）；端点缺失时确认失败 → 卡转错误态（不静默）。

**出口③ 移交卡（#61，S3+S2 / 跨仓 #61）**：模型回复末尾输出隐藏块 `<!--handoff:{…}-->`
→ `services/handoff/payload.ts` 提取/校验/剥离 → `mergeMessages` 产出 `handoffCard` step
→ 气泡内白卡（摘要 + 新建/既有项目目标）→ 确认时依次调用：
`POST /api/product/handoffs` body `{body, title?, sourceSessionId, targetKind, targetDirectory, targetName?}` → `{item:{id,…}, duplicate}`（`id` 在 `item.id`，`hof_` 前缀）；
`POST /api/session`（BFF 转发 opencode，`location.directory` + 工程 agent/model）；
`POST /api/session/{id}/prompt` 投喂 `buildHandoffMessage()`；
`POST /api/product/handoffs/{id}/consume` body `{sessionId}`（失败只记日志，不阻断跳转）。
⚠️ 端点由 homebase 侧**另一 PR** 提供，上线晚于客户端 PR；本地缺端点时卡片转 error 态（不静默、不加假数据兜底）。

## Memory / KB（Phase 6）

`src/services/memory/client.ts`：Memory 投影（`fetchMemories`）+ Forget（`forgetMemory`，作用于 memx canonical）+ KB 检索（`searchKb`）+ 分组纯函数（`buildMemoryGroups`，User / Projects 分组）。
Memory sheet（`components/pulse/MemorySheet.tsx`，Pulse → Settings → What I remember）：KB 搜索卡片 + User/Projects 分组列表 + Forget（确认后 DELETE）；sheet 打开前先 `loadToken()`（同其他可直开路由）。KB 无独立 tab/页面（PM §36：无独立管理面），入口在 Settings sheet；点搜索结果进 `/kb/doc` 阅读全文。

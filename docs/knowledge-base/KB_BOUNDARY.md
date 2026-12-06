# 知识库边界与 llm-wiki 断开（2026-12-05）

> 状态（2026-12-06 更新）：**读写双双已断**。
> - 写：homebase #206/#208 已上线，旧端点全部 410，idea 改存 homebase `ideas` 表（复查已核销：#205）。
> - 读：homebase `KB_VAULT_READ_ENABLED` 默认 false；App 侧 `KB_READ_ENABLED` 也默认 false（两道闸独立）。

## 1. 这几条边界是拍板过的

| 边界 | 含义 |
|---|---|
| llm-wiki = 个人知识库 | 现有内容是个人/技术知识，要重新榨取成知识点；**不接收 agent-mobile 写入** |
| agent-mobile 可读、不写 | 本轮连读也先断开；读契约（接口/类型/路由）保留，后续重连 |
| idea 统一放 homebase | 不再写进 llm-wiki 的 `raw/inbox/` |
| ADR | 普通功能开发**不产生 ADR**；目前不启用 ADR 流程（将来新项目在对话里生成，全文本地、摘要进 memx） |
| 不删除 llm-wiki 内容 | 先盘点、备份、验收，再谈迁/删；本轮未删任何文件 |

## 2. 读路径怎么关、怎么重连

开关只有一个：

```ts
// agent-mobile-app/src/config/features.ts
export const KB_READ_ENABLED = parseKbReadFlag(process.env.EXPO_PUBLIC_KB_READ_ENABLED);
// 只有字符串 "true" 才算开；未设置 = 关闭
```

关闭时的行为（已实现）：

| 位置 | 行为 |
|---|---|
| `components/pulse/KnowledgeSheet.tsx` | 显示「知识库已暂停」空态；**不发起** `listKbDecisions` / `searchKb` |
| `app/kb/doc.tsx` | 显示空态；**不发起** `fetchKbDoc` |
| `services/memory/client.ts` | **原样保留**（`searchKb` / `listKbDecisions` / `fetchKbDoc` / `KbHit` 都没删）；`fetchKbDoc` 已按 2026-12-06 契约返回 `{configured,item}`，未启用不再抛错 |
| BFF `/api/product/kb/*` | 未改动（读端点仍在，App 只是不调） |

重连只需设置 `EXPO_PUBLIC_KB_READ_ENABLED=true` 重新构建；不需要改任何调用方。

**注意**：这是构建期内联的变量，改值必须重新打包，不是线上热开关。

## 3. 写路径（不在本仓，已断）

2026-12-06 homebase 上线解耦（#206 / #208）：

| 端点 | 现状 |
|---|---|
| `POST /api/internal/raw-ideas` | **410** |
| `GET /api/internal/kb-inbox` | **410** |
| `POST /api/internal/decisions` | **410** |
| `POST /api/product/kb/raw-ideas` | **410**（body 带 `to:/api/product/ideas`） |
| `GET/POST /api/product/ideas` | 新的想法落点（homebase `ideas` 表） |

`kb-adapter.ts` 已无任何写函数（只剩 `searchVault` / `listDecisions` / `readVaultDoc`），`saveRawIdea` 无调用点。
本仓 App 侧本来就**没有** KB 写调用（`grep raw-ideas|saveRawIdea src/` 为空）。
生产复查证据：homebase #205（已关闭）。llm-wiki 的 `raw/inbox/` 无新文件、12 月后零修改。

## 4. 盘点结果：llm-wiki 里 agent-mobile 的产物 = 0

盘点对象：`~/workspace/gbwikis`（= `LLM_WIKI_VAULT`，486 篇 md）。

| 检索项 | 命中 |
|---|---|
| `agent-mobile` / `agent_mobile` | **0** |
| `Pulse` / `小鲸` / `伴侣` / `BFF` | **0** |
| `raw/inbox/`（companion 想法落点） | **空**（仅 `skipped/` 下 3 个小学数学文件） |
| `wiki/decisions/`（ADR 目录） | 1 篇，Azure B2C 迁移，与本项目无关 |
| `opencode` | 129 篇，均为技术笔记（教程/对比/排错），属个人知识 |

结论：**没有 agent-mobile 产物需要迁移**（用户 2026-12-05 确认「按本来就没写过处理」）。
因此本仓无 mapping 条目；下表是**将来出现产物时的归类规则**：

| 若出现 | 归到哪 | 理由 |
|---|---|---|
| `type: raw-idea` / companion 写的想法 | **homebase** | 边界：idea 统一放 homebase |
| agent-mobile 自己的产品上下文、项目经验 | **memx** `Users-gubin-workspace-agent-mobile` | 属于本项目 durable 认知 |
| 新项目 ADR | 该项目本地 `docs/` 全文 + memx 摘要 | 全文留项目，摘要进记忆 |
| 个人/技术知识 | **留在 llm-wiki** | 不迁、不动 |

迁移动作一律先「盘点 → 备份 → 验收 → 迁/删」，不直接搬文件。

## 4.5 两道闸的区别（别搞混）

| 闸 | 在哪 | 关掉时看到什么 |
|---|---|---|
| `KB_READ_ENABLED` | App 打包时内联（`EXPO_PUBLIC_KB_READ_ENABLED`） | 「知识库已暂停」——**请求根本不发** |
| `KB_VAULT_READ_ENABLED` | homebase 进程环境 | 「知识库暂未启用」——**请求发了，返回 `configured:false`** |

两者独立：只开 App 闸、homebase 闸仍关 → 走 `configured:false` 空态（PR #268 已适配）。
重连必须先开 homebase 闸（否则 App 只能看到「未启用」），再开 App 闸。

## 5. 与 llm-wiki 的关系现状

- 有**读**的接缝（client + 类型 + 路由 + 开关），当前关闭；
- **无**写的接缝（App 侧从来没有写按钮）；
- 不建立任何写依赖，也不把 memx 的摘要回灌进 llm-wiki。

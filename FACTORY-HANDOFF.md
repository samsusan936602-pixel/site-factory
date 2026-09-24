# Site Factory — 当前交接入口

**当前版本：v11。SITE-001～SITE-016 已由用户确认建设完成。后续新站从 SITE-017 起核对分配。**

## 新会话阅读顺序

1. [FACTORY-HANDOFF-v11.md](./FACTORY-HANDOFF-v11.md)：16 站清单、状态差异、资产、接续流程。
2. [BUILD-STANDARDS.md](./BUILD-STANDARDS.md)：当前有效的质量与验收标准。
3. [FACTORY-RETROSPECTIVE-v11.md](./FACTORY-RETROSPECTIVE-v11.md)：根因复盘、旧规则替代与提效工程清单。
4. 目标站点的 AGENTS.md、当前交接与相关源码。

提示词：[CODEX-PROMPT.md](./CODEX-PROMPT.md) / [CODEX-PROMPT-v11.md](./CODEX-PROMPT-v11.md)。

## 接手必须知道

- 工厂 JSON 账本仍只覆盖至 SITE-014，且 nextAvailablePort=3215；先对账，不自动复建已有站点。
- 建设完成、验收通过、服务接入、上线分别判断。旧 READY_FOR_DEPLOY 不证明真实业务可用。
- 版本、目录、端口、Git/备份与证据按站点核实；根仓库忽略 sites，部分站点有独立仓库。
- SITE-016 当前入口：[CODEX-HANDOFF.md](./sites/site-016-cycling-accessories/nextjs/CODEX-HANDOFF.md)。
- v11 本轮落实文档与有效规范；共享 QA、底座和状态迁移的待实施项见复盘。

## 历史资料

[v6 交接归档](./FACTORY-HANDOFF-v6-ARCHIVE.md)、v7～v10 交接/提示词、[v1 标准归档](./BUILD-STANDARDS-v1-ARCHIVE.md) 与 [ERROR-LOG.md](./ERROR-LOG.md) 用于溯源。冲突规则以当前标准和用户本轮需求为准。

以后升级版本时更新本入口与 CODEX-PROMPT.md，避免新会话自行猜测哪个文件最新。

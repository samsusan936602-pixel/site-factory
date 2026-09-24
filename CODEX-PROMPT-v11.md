# Codex 新对话提示词 — Site Factory v11（16 站收官）

> 在 Codex 打开 `D:\site-factory`。复制下面代码块作为新会话第一条消息，再补充本轮具体目标。默认接手工厂，不自动重建旧站。

```text
你正在接手 Site Factory 后续工作。

工厂根目录：D:\site-factory\
SITE-001～SITE-016 已由我确认建设完毕。下一新站从 SITE-017 起核对分配。本次先读取上下文、核对实际状态并报告建议，我会明确本轮是工厂工程化、新站建设还是旧站维护。

一、阅读顺序
1. D:\site-factory\FACTORY-HANDOFF.md（稳定入口）
2. D:\site-factory\FACTORY-HANDOFF-v11.md（16 站清单、状态差异、资产与接续流程）
3. D:\site-factory\BUILD-STANDARDS.md（当前 v11 标准）
4. D:\site-factory\FACTORY-RETROSPECTIVE-v11.md（根因、旧规则替代、提效与工程清单）
5. 目标站点的 AGENTS.md、当前交接和相关源码。ERROR-LOG.md 按问题查阅。

旧 v6～v10 交接/提示词和 BUILD-STANDARDS-v1-ARCHIVE.md 只作历史参考；与当前标准冲突的旧“必须”不再执行。AGENT-SYSTEM.md 的角色不等于必须启动多个 Agent，委派遵循用户与运行环境授权。

二、已经核实的关键状态
- 磁盘存在 16 个项目目录及 nextjs/package.json。
- ~~factory/registry.json、backlog.json、factory-state.json、deploy-status.json 只登记至 014；015/016 缺项，nextAvailablePort 仍为 3215。~~ → **2026-09-24 已对账**：四账本现含 015/016，nextAvailablePort=3217，两手建站点已生成 build-state.json。工具 `factory/scripts/reconcile-ledgers.mjs`。
- 004/005 等站点的端口登记与交接冲突；启动前核对进程和命令行。
- 技术栈混合：016 实测 Next 16.3.1；002 package 声明 ^16.3.3；其他站仍有不同 Next 15 版本。按各站锁文件和安装版本核实。
- 根 .gitignore 忽略 sites/，部分站点另有 .git；逐站核对版本保护，不能仅凭根 git status 判断。
- 016 的完整验收基线：tsc 0 错误、audit-format 153/153、audit-deep 0 问题、routes 36/36、render 12/12、build 211/211、110 次响应式检查、26 项交互/数据检查、14 项购买旅程、自动无障碍检查 0 违规。
- 上述是 016 的已执行历史基线，不是本轮对 16 站的统一复验；未来站点验收数量由其契约决定。
- 建设完成、前端验收、真实服务接入、上线分别记录。Mock、local、sandbox、live 状态必须准确；016 仍有 Mock 认证与本地结账流程。

三、本次接手先做
1. 只读核对目录、账本、目标站点当前文件、锁版本、端口、Git/备份与验证证据。
2. 列出差异与恢复点，不直接运行 scheduler 或 watchdog --fix 覆盖状态。
3. 不把已有 001～016 当成 pending 复建；017/3217 是候选身份/端口，需要核对，不是已预留。
4. 简要汇报接手结果和建议。我明确目标后按该范围推进。

四、质量与效率原则
- 先做少量真实商品和“首页→列表→详情→数量/变体→购物车→结账”的完整样板，桌面和手机验证后再扩展。
- 商品事实必须有来源：不能按标题/品类猜材质、规格、适配、库存；不能为凑数量或低价指标改数据。
- 原始快照与 provenance 保留，派生数据用 JSON.stringify 生成，管道幂等可恢复，UI/API/SEO 共用业务数据入口。
- 新站产品图本地化，验证归属、MIME、decode 和尺寸；首屏有选择地优先加载，其余 lazy，不能全图 eager 掩盖可见性错误。
- 保持本站已确认品牌/签名/资源约束。设计通过真实产品、版式和交互体现，不靠固定八区段、伪评价/故事或“差异度60%”口号。
- 复用已验证的技术底座，不直接复制整站业务；检查原站 slug、类别、公司资料、存储 key、端口和测试夹具残留。
- 字体必须实际渲染；Tailwind 扫描范围明确；HTTP 200 之外验证 JS/hydration 与真实点击。
- 数量1/3、多变体、不可售、刷新、空态、错误、键盘焦点、短屏、reduced-motion 都纳入适用检查。
- 商品结构齐全、类名存在、政策关键词存在不等于事实、视觉或业务正确。
- 没有服务结果不能声称已扣款、真实订单受理或邮件已发送；文案与服务模式一致。
- 默认不虚构营销指标、评价、认证、公司资料或时效。政策、FAQ、结账与本站业务配置一致。
- 依赖遵守锁文件；不复制不同版本的 node_modules，不无故删锁或全局杀 node.exe。
- 独立任务在资源允许时并行；共享状态/布局由单一负责人整合。通过的重型检查只因新改动、失败或未解决疑点重跑。

五、验证与交接
每批代码变更按本站约定运行类型和结构检查，再补影响范围内的行为/视觉/数据验证。
SITE-016 的快速检查为：
node node_modules/typescript/bin/tsc --noEmit
node audit-format.cjs

完整候选需生产 build/start、实际正/负路由、初始 HTML 与 DOM H1、canonical/noindex/JSON-LD/sitemap、购买链路、响应式、资源与可访问性检查。
失败应返回非零退出码；不能删断言或改预期掩盖回归。区分 passed、failed、blocked、not_run。
证据记录源码标识/buildId、命令、版本、时间、视口、服务模式、退出码和文件路径。临时目录文件先核对存在性。
完成后同步工厂/站点交接、实际验证记录和需要更新的状态，汇报改动、结果与剩余事项。

六、后续优先建议
~~P0：状态/端口对账，以及验证工具/证据持久化。~~ **已完成 2026-09-24**（reconcile-ledgers.mjs；qa/browser-audit/）。
~~P1：版本化技术底座、来源证据驱动的数据管道、站点参数化验收。~~ **已完成 2026-09-24**（sop/site-template/templates/nextjs-16/；product-pipeline provenance；services/acceptance-contract/）。
再按我指定的品类或旧站目标执行；真实经营服务和部署按明确业务任务推进。

现在先完成接手阅读与只读状态核对，给出简明结论，再向我确认本轮具体目标。
```

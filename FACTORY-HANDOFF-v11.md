# Site Factory v11 — 16 站收官与后续工厂交接

> 更新：2026-09-23。用户确认 SITE-001～016 建设完毕。后续新站编号从 SITE-017 起核对分配；新站品类、品牌与本轮任务由用户确定。
> 工厂路径：`D:\site-factory\`。本文件是当前状态快照；有效建设规则见 `BUILD-STANDARDS.md`。

## 1. 新会话先读什么

1. `FACTORY-HANDOFF.md`：稳定入口，指向当前版本。
2. 本文件：站点清单、现存资产、状态差异和后续任务。
3. `BUILD-STANDARDS.md`：v11 当前规范与验收门槛。
4. `FACTORY-RETROSPECTIVE-v11.md`：根因、替代旧规则、提效计划。
5. 本轮目标站点的 AGENTS.md、当前交接、设计文档和相关源码。

`ERROR-LOG.md` 用于按问题溯源；`AGENT-SYSTEM.md`、旧交接和旧提示词中的冲突条款以当前标准为准。角色分工可借鉴，历史自动运行/部署示例不构成本轮授权。

新会话可复制 `CODEX-PROMPT-v11.md`；以后优先使用稳定入口 `CODEX-PROMPT.md` 找到当前提示词。

## 2. 当前事实与完成口径

- **建设完成：16 站。** 用户已确认；本轮核实 16 个站点目录和各自 nextjs/package.json 存在。
- **SITE-016 有本轮对话中执行的生产与浏览器证据。** 001～015 的验收数字来自其交接/报告，不能合并宣称本轮全厂重测通过。
- **建设完成、前端验收、服务接入、上线分别记录。** 旧 READY_FOR_DEPLOY 标签不是实际支付、认证和经营能力的证明。
- **机器账本只登记到 014。** registry/backlog/factory-state/deploy-status 需对账迁移；当前 nextAvailablePort=3215 已落后。
- **技术版本混合。** 不能把 16 站视为同一个 Next 版本或直接复制 node_modules。
- **源码保护按站核实。** 根仓库忽略 sites；002/004/005 等目录存在独立 .git。根 git status 为空不足以证明某站被保护。

本轮交付的是新版文档、有效建设标准、旧规则纠偏与错误经验。共享底座、QA 工具工程化、状态 schema/账本迁移列为后续工程任务。

## 3. SITE-001～016 清单

所有应用工作目录都是 `D:\site-factory\sites\<目录>\nextjs\`。
产品数是所列交接中的记录；“旧”表示已发现资料滞后。端口栏为登记/文档记录，启动前必须探测实际监听。

| 站点 | 品牌 / 品类 | 目录 | 端口记录 | 产品数记录 | 交接入口 |
|---|---|---|---|---|---|
| 001 | Vitalis / 保健品 | site-001-health-supplements | registry 3200 | 正式 120；927 为归档 | [HANDOVER-S001](./HANDOVER-S001.md) |
| 002 | Brew & Leaf / 咖啡茶 | site-002-coffee-tea | registry 3201 | 旧文 79，需按最新代码复核 | [HANDOVER](./sites/site-002-coffee-tea/HANDOVER.md) |
| 003 | Organize Home / 家居收纳 | site-003-home-organization | registry 3203；旧启动例 3003 | 120 | [HANDOVER-S003](./HANDOVER-S003.md) |
| 004 | Nexus / 智能家居 | site-004-smart-home | registry 3204；交接 3022 | 120 | [HANDOVER](./sites/site-004-smart-home/HANDOVER.md) |
| 005 | Sprout / 教育玩具 | site-005-educational-toys | registry 3205；交接 3012 | 130 | [HANDOVER](./sites/site-005-educational-toys/HANDOVER.md) |
| 006 | Argent / 男士珠宝 | site-006-mens-jewelry | 3206 | 111 | [HANDOFF](./sites/site-006-mens-jewelry/HANDOFF.md) |
| 007 | Keepsake / 个性化礼品 | site-007-personalized-gifts | 3207 | 172 | [HANDOFF](./sites/site-007-personalized-gifts/HANDOFF.md) |
| 008 | Tonic / 功能性饮品 | site-008-functional-beverages | 3208 | 180 | [HANDOFF](./sites/site-008-functional-beverages/HANDOFF.md) |
| 009 | Terra Bath / 天然洗护 | site-009-natural-body-care | 3209 | 125 | [HANDOFF](./sites/site-009-natural-body-care/HANDOFF.md) |
| 010 | Seedhouse & Co. / 园艺种子 | site-010-garden-seeds | 3210 | 169 | [HANDOFF](./sites/site-010-garden-seeds/HANDOFF.md) |
| 011 | Nocturne / 睡眠床品 | site-011-sleep-bedding | 3211 | 101 / 4 类 | [HANDOFF](./sites/site-011-sleep-bedding/HANDOFF.md) |
| 012 | GameForge / 游戏外设 | site-012-gaming-peripherals | 3212 | 140 / 5 类 | [HANDOFF](./sites/site-012-gaming-peripherals/HANDOFF.md) |
| 013 | Pranam / 瑜伽健身 | site-013-yoga-fitness | 3213 | 119 / 5 类 | [HANDOFF](./sites/site-013-yoga-fitness/HANDOFF.md) |
| 014 | Floressence / 花艺工具 | site-014-floral-tools | 3214 | 180 | [HANDOFF](./sites/site-014-floral-tools/HANDOFF.md) |
| 015 | Apex Rig Works / 模拟赛车配件 | site-015-sim-racing-accessories | 3215，JSON 账本缺项 | 152 | [HANDOFF](./sites/site-015-sim-racing-accessories/nextjs/HANDOFF.md) |
| 016 | Chainline Supply / 骑行配件 | site-016-cycling-accessories | 3216，JSON 账本缺项 | 180 | [CODEX-HANDOFF](./sites/site-016-cycling-accessories/nextjs/CODEX-HANDOFF.md) |

不使用这些不同时间、不同口径的记录推算“当前全厂真实商品总数”。旧文明确记录的少量分类不足（例如 006 earrings、013 resistance-bands、015 cable-management），后续复查以实际业务入口和当前来源为准。

013/014/015/016 的交接分别记录 530/648/657/1150 张本地图；001～012 存在远程图、局部本地化或混合数据入口，不能笼统称为全厂已完成本地化。需要迁移时逐站盘点。

## 4. 状态对账：下一轮首要工程事项

> **2026-09-24 已执行。** 下表为对账前快照；015/016 现已全部入账、端口已预留、`nextAvailablePort=3217`、build-state.json 已生成，watchdog 全绿。对账工具 `factory/scripts/reconcile-ledgers.mjs`。

| 文件 | 对账前核对结果（已修复） | 处理方式（已落实） |
|---|---|---|
| `factory/registry.json` | ~~14 站；缺 015/016~~ → 现 16 站 | 已补 SITE-015/016（dir/category/port/status/phase），保留来源 |
| `factory/backlog.json` | ~~queue 截止 014~~ → 现 16 条 | 已追加 015/016 completed 项（`importedBy` 标记） |
| `factory/factory-state.json` | ~~completedSites 截止 014；nextAvailablePort=3215~~ → 16 站 / 3217 | 已派生；未覆盖已有记录 |
| `factory/deploy-status.json` | ~~14 站均 canDeploy=false；15/16 缺项~~ → 16 站 | 已追加 015/016，门状态记 `null`（未重验）+ notes |
| `sites/*/build-state.json` | ~~001～014 有；15/16 缺~~ → 16 站全有 | 已生成完成态，时间为迁移时刻、`importedBy` 标记，未虚构历史 |

推荐迁移流程：

1. 只读生成 expected/observed 差异，确认目录、编号、业务入口、版本、端口和独立仓库。
2. 阅读 `factory/scripts/factory-scheduler.mjs`、watchdog 与 schema；记录字段读取/写入者。
3. 明确字段拥有者：站点身份/端口登记、站点阶段与验收证据、待建需求、服务/部署结果分别有单一来源；全厂数量等汇总由这些事实派生，历史记录保留来源与 unknown。
4. 先验证 dry-run、重复运行无新增漂移、兼容旧枚举和故意冲突夹具。
5. 暂停或协调相关自动写入者，对确需修复的数据备份、原子更新，再跑一致性检查，避免与后台进程互相覆盖。

编号 017 和端口 3217 是下一站候选；未预留、未探测空闲。已存在的 001～016 必须视为占用身份，不因旧账本缺项而复建。不要直接运行会写状态或启动任务的 scheduler/watchdog --fix 来代替对账。

## 5. 设计资产索引

以下为交接中记载的视觉方向，供选型比较；001～015 本轮没有逐页重新截图。新站应查看最相关站点的最新实现，而非只比字体名称。

| 站点 | 方向与字体 | 识别线索 |
|---|---|---|
| 001 | Supplement Index；Instrument Serif + DM Sans | 编辑索引、平面分区、5 段叙事 |
| 002 | 咖啡棕/奶油；Playfair Display + Inter | 茶咖陈列，文档可能滞后 |
| 003 | 暖纸/陶土/鼠尾草；Space Grotesk + Inter | 家居整理、秩序感 |
| 004 | Cold Luxury / 黑蓝；Geist + Geist Mono | 智能配件、玻璃与产品分栏 |
| 005 | Olive / Brick / Paper；Outfit + JetBrains Mono | Soft Structuralism、横向分类与非对称精选 |
| 006 | Slate / Terracotta；Sora + DM Sans | 男士珠宝编辑式大图 |
| 007 | Plum / Champagne；Cormorant Garamond + Figtree | 礼品、层次叠放 |
| 008 | Navy / Copper；Bricolage Grotesque + Hanken Grotesk | 斜切首屏、横向分类 |
| 009 | Dark Teal / Amber；Newsreader + Manrope | 拼贴、材质/配方陈列 |
| 010 | Forest / Gold / Linen；Spectral + Plus Jakarta Sans | 种子目录编号 |
| 011 | Cream / Navy / Brass；Lora + Mulish | Night Sky、文字驱动、列表 |
| 012 | Charcoal / Electric Green；Chakra Petch + Lexend | 游戏设备、网格/发光节奏 |
| 013 | Sage / Clay / Bone；Fraunces + Outfit | Breath Wave、Asana Numbers、浮动导航 |
| 014 | Burgundy / Ivory；DM Serif Display + Work Sans | Specimen Numbers、Petal Veil、侧帘导航 |
| 015 | Carbon / Electric Blue；Orbitron + Barlow Condensed | Track Map、Telemetry、全屏菜单/购物车 |
| 016 | Slate / Sand / Burnt Orange；Syne + Archivo | Chainline、Dock、Lane、Wheel、Elevation |

新站至少两个有用途的品牌识别元素，以及三个可解释的组合差异。成熟购物流程可复用；无需为了“设计池已满”强行上 3D/视频或重新发明每个抽屉。

## 6. 可复用实现与限制

### 优先复用的技术经验

- 003：单一业务入口、审查快照、audit-only 的 SEO/内容审查、行为测试。
- 004/005：各自的 checkout/业务边界实现可供按需研究，先看本站交接与测试，不假定与 016 同构。
- 013～016：商品图本地化、JSON.stringify 输出、下载恢复经验。
- 016：字体连接、精确 Tailwind 扫描、dev origin、变体/数量、Modal 焦点、FormField、PolicyDocument、reduced-motion 完整显示。

### 当前没有完成的抽象

`sop/site-template/templates/nextjs/` 和各站脚本是现有资产，不等于已升级到 v11 的通用模板。后续应提取“技术基础 + 站点配置 + 数据 adapter + 验收契约”；不要把整个 015/016 的品牌、公司、目录、存储 key 和断言复制成新站。

### 版本策略

016 最近实测 Next 16.3.1 / React 19.2.8 / Tailwind 4.3.3 / Zustand 5.0.14 / Framer Motion 11.18.2。002 当前 package 声明 ^16.3.3；其余站有不同 Next 15 范围/锁定版本。

package 声明不等于安装版本；旧站按自己的 lockfile 维护，新底座先核实兼容性并通过完整测试再固定版本。不要复制不同版本的 node_modules 或全厂直接升级。

## 7. 最近的 SITE-016 验收基线

这是已执行的上一轮结果，不是所有站点的统一基线：

| 项目 | 结果 |
|---|---|
| tsc | 0 错误 |
| next build | 211/211，含 180 产品 SSG |
| audit-format | 153/153 |
| audit-deep | 0 ISSUES / 0 WARNINGS |
| check-routes | 36/36，真实六分类 |
| render | 12/12；DOM H1=1，响应 HTML 静态 H1，含正/负路由 |
| 响应式 | 22 页 × 5 宽度 = 110 次通过 |
| 交互/数据 | 26 项通过 |
| 购买旅程 | 14 项通过 |
| axe | 22 页 + 3 关键状态，0 违规 |
| 抽查资源/运行 | 外部页面资源 0，浏览器错误 0 |

016 的认证为 Mock，结账是本地前端流程，Contact 生成 mailto；这些 UI 验证不证明真实支付/邮件/运营完成。

~~当前 016 的浏览器工具位于本机 Temp~~ → **已迁移。** 持久化 QA 资产现位于 `qa/browser-audit/`（见 §10-2）。原 Temp 路径仅作历史参考：

```text
qa/browser-audit/smoke.cjs          快速就绪探针（路由 + 控制台错误）
qa/browser-audit/final-browser.cjs  响应式 + axe + 目录/数据 + schema
qa/browser-audit/journey.cjs        购买链路 + axe 检查点
qa/browser-audit/preview.cjs        整页截图（桌面 + 移动）
```

证据默认写入 `qa/browser-audit/evidence/`（`AUDIT_EVIDENCE` 可改）。原 Temp `site016-design-audit/evidence/` 的 `final-browser.json`/`journey.json` 为 016 升级时的历史验收结果。

新机器/新会话：进入 `qa/browser-audit/`，`npm install`，按 README 设 `AUDIT_URL` 等环境变量即可复现，无需再核对 Temp 临时文件。

## 8. 接续操作手册

### 第一步：确认目标与保护现状

- 确定本轮是工厂工程化、SITE-017 新站还是明确的旧站维护。
- 读取目标目录/AGENTS/交接/package；检查实际 Git 根、忽略规则与用户改动。
- 先对账站点 ID 和端口；不从旧 pending/nextAvailablePort 自动分配。

### 第二步：确认服务

PowerShell 5.1 示例，先只读查看本站端口：

```powershell
Get-NetTCPConnection -LocalPort 3216 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
  Get-CimInstance Win32_Process -Filter "ProcessId = $($_.OwningProcess)" | Format-List ProcessId,CommandLine
}
```

示例 3216 只对应 SITE-016，其他站换成已确认端口。确认归属后才停止/切换；使用终端工具的 workdir，不全局杀 node.exe。

在本站 nextjs 工作目录，端口空闲后可运行：

```powershell
node node_modules/next/dist/bin/next dev -p 3216
```

### 第三步：验证与交接

按本站已有测试约定执行。SITE-016 示例：

```powershell
node node_modules/typescript/bin/tsc --noEmit
node audit-format.cjs
node audit-deep.cjs
node check-routes.cjs
```

生产候选先停止本站服务，再 build/start 并验证同一份输出：

```powershell
node node_modules/next/dist/bin/next build
node node_modules/next/dist/bin/next start -p 3216
```

类型检查/结构检查快速运行；行为、视觉、生产检查按影响范围与候选版本安排。不要把 153 项、36 路由、12 页或 211 构建页数硬编码为 SITE-017 必须相同的数量。

## 9. 工厂目录导航

| 路径 | 当前用途 |
|---|---|
| `factory/scripts/factory-scheduler.mjs` | 现有调度实现，运行前核实行为与状态差异 |
| `factory/STATE-MACHINE.md` | 旧机器枚举/数据结构参考，不代表新报告维度已迁移 |
| `factory/watchdog/` | 状态检查/修复工具；先读实现和 dry-run 语义 |
| `factory/registry.json` / `backlog.json` / `factory-state.json` / `deploy-status.json` | 当前存在漂移的工厂账本 |
| `services/auto-design/` | 既有设计生成资产 |
| `services/source-discovery/` / `product-pipeline/` | 既有发现/采集处理资产 |
| `services/reality-probe/` / `state-lint/` / `design-reviewer/` | 既有自审工具，需验证其覆盖范围与当前结构适配 |
| `services/content-writer/` / `seo-optimizer/` | 默认按 audit-only 思路审查，避免覆盖已确认内容和 SEO |
| `services/deploy-prep/` | 原有部署准备资产；目标平台和能力按用户本轮目标核对 |
| `sop/site-template/templates/` | 历史模板，需抽离/验证为 v11 技术底座 |
| `.agents/skills/` | 技能资源，按任务加载；一般建议服从本站明确约束 |

历史资料中 AWS Amplify 与 Vercel 的部署描述有冲突。以目标站点和用户明确部署目标为准，不从旧示例推定当前授权或集成完成；交接只记录配置键名/用途，不记录秘密值。

## 10. 后续任务优先级

> **2026-09-24 更新：P0-1、P0-2、P1-3、P1-4、P1-契约 已落地。** 验证证据见下。

1. ~~**P0 状态与端口对账**~~ **已完成。** `factory/scripts/reconcile-ledgers.mjs`（dry-run 默认 / `--apply` 备份+原子写 / `--status` 机器可读）。补齐 015/016 于 registry/backlog/factory-state/deploy-status，并为两手建站点生成 `build-state.json`（`importedBy` 标记，时间为迁移时刻而非虚构）。幂等：重跑 dry-run 报 0 漂移。watchdog 全绿（stateConsistency/crossFileDrift/backlogLag PASS）。
2. ~~**P0 QA 工具持久化**~~ **已完成。** `qa/browser-audit/`（`browser.cjs` 共享启动器自动探测 `%LOCALAPPDATA%\ms-playwright\chromium-*`，`BROWSER_EXECUTABLE` 可覆盖；`AUDIT_URL`/`AUDIT_PRODUCT_ID`/`AUDIT_BRAND_FONT` 等全参数化）。去除 Temp/固定 Chrome 路径。smoke 对 016 实测 4 路由 200/0 错误。
3. ~~**P1 版本化技术底座**~~ **已完成（首版）。** `sop/site-template/templates/nextjs-16/`：精确锁定 Next 16.3.1/React 19.0.0/Tailwind 4.0.0 等（无 caret），`{{SITE_SLUG}}`/`{{PORT}}` 占位。来源与门证据记于 `BASELINE.md`。未改旧 `templates/nextjs/`；SITE-017 一次绿建后再切换 scheduler 默认。
4. ~~**P1 数据 provenance 与幂等管道**~~ **已完成（provenance 部分）。** `services/product-pipeline/cli.mjs` 的 `buildSiteProduct` 现输出 `provenance{sourceUrl,sourceOrigin,sourceType,sourceId,fetchedAt,pipeline{name,version},rawSnapshotRef}`。e2e 4/4 通过。
5. **P1 参数化验收契约** **已完成。** `services/acceptance-contract/`（schema.json + validate.mjs）。从站点 `config/site.ts` 派生分类/域名，断言路由/API/数据一致性 + 404 探针。对 016 实测 28/28 通过，`--json` 出报告。
6. **P1 用户指定的旧站复查或 SITE-017**：先代表性数据和一条完整购买链路，再铺开。
7. **P2 测量与服务集成**：有记录后优化并发/缓存/时长；按真实需求接入支付、认证、订单、邮件和部署。

完成标准和每项验收条件详见 `BUILD-STANDARDS.md` 与复盘的工程清单。单站“6h”、全厂“112 条错误”、设计“60% 差异”等旧口号不作为 v11 事实。

## 11. 新会话首次报告

用简短报告说明：16 站建设完成；本轮目标；观察到的账本/版本/端口差异；将复用的资产；下一步及验收方法。用户尚未给出具体工作时先确认目标，不重复建设 001～016，也不自行启动长期调度或批量改站。

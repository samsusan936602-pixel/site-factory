# Site Factory — 全自动 7×24 建站架构 v4.0

## 核心原则

**完全无人值守**：从品类需求到部署上线，全流程自动化，无需人工审批。唯一人工环节是 FAILED → triage 队列。

**状态外置**：所有状态写入磁盘（`build-state.json` / `factory-state.json`），不依赖对话记忆。长对话/上下文压缩不影响工厂运行。

**持续监控**：Factory Watchdog 守护进程每60秒执行11项健康检查，自动修复状态文件漂移，防止"状态脱节"问题再次发生。

## 工厂流水线

```
backlog.json（品类队列，JSON）
    ↓ factory-scheduler 取下一个 pending
分配端口（factory-state.json registry）
    ↓
PLANNING → DESIGN_GENERATING（auto-design 引擎）
    ↓
BUILDING（复制 nextjs 模板 + 产品管道抓取）
    ↓
SELF_REVIEW（reality-probe 5类机器门禁）
    ↓
DEPLOYING（deploy.ps1 → vercel/static/pm2）
    ↓
DONE → MONITORING（patrol.ps1 每15分钟巡检）
    ↓
异常：FAILED → TRIAGE 队列 → 人工处理 → 重新入队

旁路监控（持续运行）：
    Factory Watchdog（每60s轮询）
    ├─ 11项健康检查
    ├─ 自动修复状态漂移
    ├─ 告警 + 审计日志
    └─ 不碰业务代码，不推进 phase
```

## Watchdog 监控系统（v4.0 新增）

```
Factory Watchdog（factory/watchdog/）
├── watchdog.mjs              # 主守护进程
├── checks.mjs                # 11项健康检查
├── reconcile.mjs             # 4种修复策略
├── alerts.mjs                # 告警引擎（cooldown限流）
├── watchdog.config.json      # 配置（所有阈值外置）
├── watchdog-state.json       # 运行时状态（自动生成）
├── watchdog.log              # 审计日志（自动生成）
└── register-watchdog.ps1     # PM2/Task Scheduler 注册
```

**Watchdog 与 Scheduler 的关系：**
- Scheduler 负责建站流水线（推进 phase）
- Watchdog 负责监控状态文件一致性（修复漂移）
- Watchdog 不启动/停止 Scheduler
- Scheduler 不依赖 Watchdog（但 Watchdog 发现 Scheduler 崩溃会告警）
- 两者通过状态文件间接通信，无直接调用

**PM2 双保险：**
```
PM2
├── factory-scheduler (建站调度)
└── factory-watchdog  (状态监控)
```

## 完整文件清单（已实现）

```
D:\site-factory\
├── factory\
│   ├── ARCHITECTURE.md          本文件
│   ├── backlog.json              品类队列（JSON，11个待建）
│   ├── registry.json             资源注册表（JSON）
│   ├── factory-state.json        全局状态（运行期生成）
│   ├── triage-queue.json         失败队列（运行期生成）
│   ├── discovery-log.json        趋势发现日志
│   ├── STATE-MACHINE.md          状态机规则文档
│   └── scripts\
│       ├── factory-scheduler.mjs  主调度器（状态机，从磁盘恢复）
│       ├── discover-trending.mjs  趋势发现（每小时）
│       ├── deploy.ps1             部署（vercel/static/pm2）
│       ├── rollback.ps1           回滚到上一版本
│       ├── patrol.ps1             线上巡检（健康/响应/API）
│       ├── triage.ps1             失败队列管理（list/resolve/clear）
│       ├── factory-status.ps1     全厂看板
│       ├── new-site.ps1           新建站点脚手架
│       └── register-site.ps1      资源注册
├── services\
│   ├── auto-design\              自动设计引擎
│   │   ├── engine.mjs            品类→设计（变量字体/玻璃拟态/滚动动画）
│   │   └── test\engine.mjs
│   ├── product-pipeline\         商品管线（图片去重 v2）
│   │   ├── cli.mjs               抓取/标准化/门禁（5道门禁）
│   │   ├── SPEC.md               品类≥20/站点≥80
│   │   ├── test\dedup-test.mjs    图片去重单元测试（28用例）
│   │   └── test\e2e-test.mjs      端到端流水线测试（11检查）
│   ├── reality-probe\            真实性探针
│   │   ├── design.md             设计文档
│   │   └── engine.mjs            实现（5类探针）
│   ├── state-lint\               状态一致性门禁
│   │   ├── design.md             设计文档
│   │   └── lint.mjs              实现（4项检查）
│   └── category-discovery\       趋势品类发现
│       ├── discovery.mjs         重叠检测+评分
│       └── package.json
├── sop\
│   └── site-template\
│       ├── phases\               全部 6 个阶段 SOP
│       │   ├── 01-planning.md
│       │   ├── 02-design-review.md
│       │   ├── 03-building.md
│       │   ├── 04-self-review.md
│       │   ├── 05-deploying.md
│       │   └── 06-monitoring.md
│       └── templates\
│           ├── design-system/    设计系统模板
│           ├── nextjs/           Next.js 骨架（app/api/products 等）
│           ├── policies/         美国电商政策（7天退换/隐私/退款/条款）
│           └── payment-icons/    支付标识组件（Visa/MC/Amex/PayPal/ApplePay）
├── sites\                        各站点项目目录（构建产出）
│   └── {siteId}-{category}\
│       ├── build-state.json      本站状态机
│       ├── DESIGN_SYSTEM.md
│       ├── color-tokens.css
│       ├── data/products.json
│       ├── public/images/products/{slug}/  ← 每产品独立主图
│       ├── app/ components/ ...
│       └── reality-probe-report.json
└── global-rules\
    └── LESSONS_LEARNED.md        全局铁律（含图片去重规则）
```

## 关键修复记录

| 问题 | 修复 |
|------|------|
| 图片复用跨产品 | 产品管道 v2：perceptual hash 全局去重 + 文件名匹配 + 通用图过滤 |
| backlog YAML/JSON 混用 | 全部改用 JSON（backlog.json / registry.json） |
| 调度器空壳 | factory-scheduler v3：完整状态机，从磁盘恢复 |
| reality-probe 仅设计文档 | 已实现 engine.mjs（依赖/运行时/数据/前端连线/枚举一致性） |
| state-lint 仅设计文档 | 已实现 lint.mjs（状态一致/UTF-8/产物/心跳） |
| 缺部署/回滚/巡检 | deploy.ps1 / rollback.ps1 / patrol.ps1 全部实现 |
| 缺 5 个阶段 SOP | 01/03/04/05/06 全部补齐 |

## 启动工厂

```powershell
# 前台运行（可看日志）
node D:\site-factory\factory\scripts\factory-scheduler.mjs

# 后台运行
Start-Process node -ArgumentList "D:\site-factory\factory\scripts\factory-scheduler.mjs" -NoNewWindow
```

## 人工介入（triage）

```powershell
# 查看失败队列
powershell -File D:\site-factory\factory\scripts\triage.ps1

# 处理后重新入队
powershell -File D:\site-factory\factory\scripts\triage.ps1 -Action resolve -SiteId SITE-003
```

## 测试

```bash
# 图片去重单元测试
cd services/product-pipeline && node test/dedup-test.mjs

# 端到端流水线测试
cd services/product-pipeline && node test/e2e-test.mjs
```

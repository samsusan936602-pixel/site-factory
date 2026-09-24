# Factory Scheduler — 全自动建站调度器

> **历史运行设计。** 当前账本仅覆盖到 014，而 001～016 已建设完成。启动前按 [FACTORY-HANDOFF-v11.md](../FACTORY-HANDOFF-v11.md) 对账并核对实际代码；下方“已授权自动部署”等文字不构成本轮运行/部署授权。有效质量标准为 [BUILD-STANDARDS.md](../BUILD-STANDARDS.md)。

## 工作模式

```
┌──────────────────────────────────────────────────┐
│               FACTORY LOOP（永续运行）             │
│                                                    │
│  1. 扫描 registry → 统计 in-flight 站点数         │
│  2. 若 in-flight < maxConcurrent（默认3）         │
│     且 backlog 非空                                │
│     → 取下一个 pending 品类                        │
│     → 分配端口/服务器（registry）                   │
│     → 自动生成设计系统（auto-design，无需人工审批） │
│     → 调用 OpenCode CLI 启动站点构建会话           │
│     → 站点状态 → BUILDING                          │
│  3. BUILDING 完成 → SELF_REVIEW → 自动通过/修复   │
│  4. 部署 → DONE → patrol 巡检                     │
│  5. 循环回到 1                                     │
└──────────────────────────────────────────────────┘
```

## 关键设计决策

1. **设计评审自动化**：auto-design 引擎根据品类自动生成唯一色板/字体/布局，无需用户审批。
2. **QA 自动化**：reality-probe 机器门禁替代人工 QA，通过/不通过二元判定。
3. **部署自动化**：用户预先授权批量部署权限，调度器自动执行 deploy.ps1。
4. **审核队列保留**：只有 FAILED 站点才进 triage 等人工介入，正常站点全自动。

## 启动方式

```powershell
# 启动工厂调度器（持续运行）
powershell -NoProfile -ExecutionPolicy Bypass -File D:\site-factory\factory\scripts\factory-scheduler.ps1

# 或用 Node.js 调度器
node D:\site-factory\factory\scripts\factory-scheduler.mjs
```

## 监控

- `factory-status`：查看全厂状态
- `patrol`：定时巡检 DONE 站点
- `review-queue/`：仅 FAILED 站点材料包

## Watchdog 监控（v4.0 新增）

Factory Watchdog 是独立于 Scheduler 的守护进程，持续监控工厂状态文件：

```powershell
# 启动 Watchdog（dry-run 模式，只报告不修复）
node D:\site-factory\factory\watchdog\watchdog.mjs

# 修复模式
node D:\site-factory\factory\watchdog\watchdog.mjs --fix

# 一次性状态检查
node D:\site-factory\factory\watchdog\watchdog.mjs --status
```

**Watchdog 职责边界：**
- ✅ 监控 11 项健康指标（状态一致性、心跳、跨文件漂移等）
- ✅ 自动修复 4 类问题（状态矛盾、缺失站点、backlog 滞后、孤儿站点）
- ✅ 告警 + 审计日志
- ❌ 不启动/停止 Scheduler
- ❌ 不推进站点 phase
- ❌ 不修改业务代码

**与 Scheduler 的配合：**
1. Scheduler 崩溃 → Watchdog 检测到 `factory-state.json` 过时 → 发出 WARNING 告警
2. Scheduler 写入状态有误 → Watchdog 检测到跨文件漂移 → 自动修复（`--fix` 模式）
3. Scheduler 正常运行 → Watchdog 静默通过所有检查

**推荐部署方式：**
```powershell
# PM2 同时管理 Scheduler 和 Watchdog
pm2 start factory/scripts/factory-scheduler.mjs --name factory-scheduler
pm2 start factory/watchdog/watchdog.mjs --name factory-watchdog -- --fix --daemon
pm2 save
pm2 startup
```

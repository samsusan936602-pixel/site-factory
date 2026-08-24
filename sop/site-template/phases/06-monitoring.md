# Phase 06: Monitoring（上线监控阶段）

版本：3.0.0
前置条件：DEPLOYING（05）成功，站点已上线
后继阶段：持续运行 / FAILED → TRIAGE

## 1. 目标

站点上线后持续健康检查，发现问题自动告警或回滚，保证 7×24 可用性。

## 2. 监控指标

由 `factory/scripts/patrol.ps1` 定期执行：

| 指标 | 检查方式 | 阈值 | 动作 |
|------|----------|------|------|
| 可用性 | curl HTTP 状态码 | ≠200 连续 3 次 | 告警 + 尝试回滚 |
| 响应时间 | curl -w %{time_total} | >5s | 告警 |
| 首页内容 | 检查关键 DOM（产品网格/页脚） | 缺失 | 告警 |
| 图片 404 | 抽样检查图片 URL | >5% 404 | 告警 |
| 产品 API | /api/products 返回合法 JSON | 失败 | 告警 |
| 证书过期 | SSL 到期日 | <7 天 | 告警 |

## 3. 巡逻频率

- 每 15 分钟一次健康检查
- 每天一次深度检查（全站图片抽样、所有页面遍历）

## 4. 告警通道

- 控制台日志：`factory/logs/patrol-{date}.log`
- 失败站点写入 `factory/triage-queue.json`
- （可选）Webhook 通知到运维群

## 5. 自动回滚

连续 3 次可用性检查失败 → 触发 `rollback.ps1`：
- Vercel：回退到上一稳定 deployment
- 静态/PM2：恢复上一版构建产物
- 回滚后重新健康检查，仍失败则标记 DEGRADED + 人工 triage

## 6. 状态记录

每个站点在 `factory-state.json` 中维护：

```json
{
  "monitoring": {
    "lastCheck": "2026-07-17T06:00:00Z",
    "status": "healthy",
    "consecutiveFailures": 0,
    "lastDeploy": "2026-07-17T05:30:00Z",
    "deployVersion": "v12"
  }
}
```

## 7. 门禁检查清单

- [ ] patrol.ps1 可运行且产出日志
- [ ] 失败站点正确进入 triage-queue.json
- [ ] 回滚脚本存在且可执行
- [ ] 监控状态写入 factory-state.json

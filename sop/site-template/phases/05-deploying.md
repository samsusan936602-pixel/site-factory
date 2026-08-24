# Phase 05: Deploying（部署阶段）

版本：3.0.0
前置条件：SELF_REVIEW（04）全部通过
后继阶段：DONE（06 monitoring）或 TRIAGE

## 1. 目标

把构建好的 Next.js 站点部署到可公开访问的 URL，接入支付与域名。

## 2. 部署目标

支持以下部署方式（按 registry 中 server 配置选择）：

| 方式 | 适用 | 脚本 |
|------|------|------|
| Vercel | 独立站点（推荐） | `deploy.ps1 --target vercel` |
| 静态导出 + S3/Cloudflare | 轻量站 | `deploy.ps1 --target static` |
| 自有服务器（PM2） | 已有服务器 | `deploy.ps1 --target pm2` |

## 3. 部署步骤（Vercel 示例）

1. `vercel link` 关联项目（首次需手动授权一次）
2. `vercel build --prod` 产出生产构建
3. `vercel deploy --prebuilt --prod` 发布
4. 绑定域名（从 registry 分配，如 `sitename.com`）
5. 配置环境变量（如支付公钥——仅公钥，无密钥落盘）
6. 等待 DNS 生效，curl 健康检查

## 4. 部署后校验

- [ ] 首页 HTTP 200
- [ ] /products API 返回 JSON
- [ ] 页脚支付标识可见
- [ ] 图片 CDN 可访问（无 404）
- [ ] SSL 证书有效（https 可访问）

## 5. 回滚机制

部署失败或健康检查不通过时：

```bash
node rollback.ps1 --site {siteId}
```

回滚逻辑：
- 保留上一成功版本（Vercel 自动保留 deployment 历史）
- 若新版本健康检查失败，自动 `vercel rollback` 到上一稳定版本
- 标记站点状态为 DEGRADED，进入监控告警

## 6. 门禁检查清单

- [ ] 部署命令退出码 0
- [ ] 生产 URL 返回 200
- [ ] 域名 DNS 解析生效
- [ ] SSL 有效
- [ ] 健康检查脚本通过

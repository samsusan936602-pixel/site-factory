# Phase 04: Self-Review（自检门禁）

版本：3.0.0
前置条件：BUILDING（03）完成，站点可 `npm run build`
后继阶段：DEPLOYING（05）或 TRIAGE

## 1. 目标

在部署前用机器门禁自动拦截明显缺陷，减少人工 triage 负担。

## 2. 门禁类别

由 `services/reality-probe/engine.mjs` 执行以下 5 类探针：

### 2.1 依赖探针（dependency）
- [ ] package.json 中所有依赖可安装（npm install 无报错）
- [ ] 无已知高危漏洞（npm audit 0 critical）
- [ ] lockfile 存在且一致

### 2.2 运行时探针（runtime）
- [ ] `npm run build` 退出码为 0
- [ ] 无未捕获的编译错误
- [ ] 无 TypeScript 类型错误（next build 自带 tsc）

### 2.3 数据探针（data）
- [ ] data/products.json 可解析
- [ ] 商品数 ≥ 品类下限（20）/ 站点下限（80）
- [ ] 每个商品含 title / price / images（非空）
- [ ] 图片文件实际存在于 public/images/products/{slug}/
- [ ] **图片去重校验**：任意两张产品的主图 hash 不相同（见产品管道 v2）

### 2.4 前端接线探针（frontend-wiring）
- [ ] 首页渲染产品网格（API 返回非空）
- [ ] 详情页路由 /products/{slug} 可访问
- [ ] 购物车状态可在客户端保持
- [ ] PaymentFooter 在页脚渲染
- [ ] 无控制台报错（构建期静态检查）

### 2.5 枚举一致性探针（enum-consistency）
- [ ] categories.json 中的 category id 与 products.json 中引用的 category 一致
- [ ] 产品 status 枚举值合法（active / draft / archived）
- [ ] 支付标识枚举与模板一致（visa/mastercard/amex/paypal/applepay）

## 3. 执行方式

```bash
node services/reality-probe/engine.mjs --site {siteDir}
```

输出 `reality-probe-report.json`：
```json
{
  "siteId": "SITE-001",
  "passed": true,
  "probes": {
    "dependency": { "status": "pass", "details": "..." },
    "runtime": { "status": "pass", "details": "..." },
    "data": { "status": "pass", "details": "..." },
    "frontend-wiring": { "status": "pass", "details": "..." },
    "enum-consistency": { "status": "pass", "details": "..." }
  },
  "errors": []
}
```

## 4. 门禁结果

- 全部 pass → 进入 DEPLOYING（05）
- 任一 fail → 记录错误，重试（最多 3 次）→ 仍失败则 TRIAGE

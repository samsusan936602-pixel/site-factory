# Phase 03: Building（构建阶段）

版本：3.0.0
前置条件：DESIGN_REVIEW（02）通过，DESIGN_SYSTEM.md + color-tokens.css 已生成
后继阶段：SELF_REVIEW（04）

## 1. 目标

用 Next.js App Router 把设计系统落地为可运行站点，集成真实抓取的商品数据。

## 2. 技术约束（铁律）

- 后端只保留 API 路由（app/api/*），**不接数据库**
- 所有内容纯英文
- 页脚必须展示：Visa / Mastercard / American Express / PayPal / Apple Pay
- 每个站点视觉差异化（见 02-design-review.md 差异化规则）
- 图片必须无水印、高清、主体突出、且与产品匹配（见产品管道 v2 规则）

## 3. 目录结构（强制）

```
sites/{siteId}-{category}/
├── app/
│   ├── layout.tsx              # 引入 globals.css + 字体
│   ├── page.tsx                # 首页
│   ├── globals.css             # 引入 color-tokens.css 变量
│   ├── products/
│   │   ├── page.tsx            # 列表页
│   │   └── [slug]/page.tsx     # 详情页
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── policies/
│   │   ├── returns/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── refund/page.tsx
│   │   └── terms/page.tsx
│   └── api/
│       ├── products/route.ts   # 返回 data/products.json
│       └── categories/route.ts # 返回 categories.json
├── components/
│   ├── PaymentFooter.tsx       # 支付标识组件
│   ├── ProductCard.tsx
│   └── Nav.tsx
├── data/
│   ├── products.json           # 产品管道输出
│   └── categories.json
├── public/images/products/     # 产品图片（按 slug 分目录）
├── DESIGN_SYSTEM.md
├── color-tokens.css
├── next.config.ts
├── package.json
├── tsconfig.json
└── build-state.json
```

## 4. 构建步骤

1. 复制 `sop/site-template/templates/nextjs/` 基础骨架
2. 注入 auto-design 生成的 `DESIGN_SYSTEM.md` + `color-tokens.css`
3. 复制政策模板 `sop/site-template/templates/policies/` → `app/policies/`
4. 复制支付图标 `sop/site-template/templates/payment-icons/` → `components/PaymentFooter.tsx`
5. 运行产品管道 `cli.mjs` 生成 `data/products.json` + 图片
6. 实现首页/列表/详情/购物车/结算页面（调用 API 路由读 JSON）
7. `npm install` + `npm run build` 验证编译通过

## 5. 门禁检查清单

- [ ] `npm run build` 成功无错误
- [ ] app/api/products/route.ts 返回合法 JSON
- [ ] PaymentFooter 包含 5 个支付标识
- [ ] globals.css 引入了 color-tokens.css 的 CSS 变量
- [ ] data/products.json 存在且商品数 ≥20（品类）/ ≥80（站点）
- [ ] public/images/products/ 下每个产品有独立主图（无跨产品复用）
- [ ] 纯英文文案，无中文残留
- [ ] 4 个政策页均可访问

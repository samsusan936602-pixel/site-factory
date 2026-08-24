# Site-001 Vitalis — 交接文档

> 生成时间：2026-07-22
> 路径：`D:\site-factory\sites\site-001-health-supplements\nextjs\`

---

## 基本信息

| 项目 | 值 |
|------|-----|
| 品牌名 | Vitalis |
| 品类 | 健康保健品 |
| 域名 | vitalishealth.com（未部署） |
| 联系邮箱 | support@vitalishealth.com |
| 公司 | Vitalis Health LLC, Denver, CO |
| 配色 | Supplement Index：Paper #F4F1E8、Ink #11261C、Cobalt #2454FF、Citron #D9FF43、Coral #FF705D |
| 字体 | Instrument Serif (display) + DM Sans (body)，via next/font/google |
| 框架 | Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11 |
| 额外依赖 | lucide-react, class-variance-authority, clsx, tailwind-merge |

---

## 产品数据

| 项目 | 值 |
|------|-----|
| 正式产品数 | 120（6分类 × 20） |
| 完整备份 | 927件，`sites/site-001-health-supplements/archive/products-927-2026-07-22.ts` |
| 筛选报告 | `sites/site-001-health-supplements/archive/product-selection-2026-07-22.json` |
| 数据来源 | 真实 Shopify `/products.json` |
| 来源店铺 | naturemade.com (195), vitalproteins.com (37), microingredients.com (250), nutricost.com (250), doublewoodsupplements.com (203) |
| 图片 | 真实 Shopify CDN |
| 价格 | 真实变体价格 |

**分类分布：**

| slug | 名称 | 数量 |
|------|------|------|
| vitamins | Vitamins & Minerals | 20 |
| heart | Heart & Blood Sugar | 20 |
| joint | Joint & Bone Support | 20 |
| fitness | Fitness & Performance | 20 |
| digestive | Digestive Health | 20 |
| greens | Greens & Superfoods | 20 |

**筛选规则：** 对原 927 件商品逐一实测 Shopify 主图可访问性和原始尺寸；以图片分辨率为最高权重，综合图片数量、描述长度、可售变体和基础字段完整度，每类保留前 20 件。入选主图最低 1200×1200，每类平均 5 张产品图，入选对象与备份逐字段一致。

---

## 文件结构

```
nextjs/
├── app/
│   ├── layout.tsx              # Instrument Serif+DM Sans, Header, Footer, CartDrawer, CookieBanner, ToastProvider
│   ├── page.tsx                # 首页客户端API壳，组合5个Supplement Index sections
│   ├── globals.css             # Supplement Index tokens、排版、flat editorial primitives
│   ├── shop/page.tsx           # 分类筛选+排序+ProductCard grid (allProducts from products.ts)
│   ├── product/[id]/page.tsx   # 服务端SEO壳, metadata, JSON-LD, 404
│   ├── sitemap.ts              # 130条公开URL
│   ├── robots.ts               # 排除API/购物车/结账
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── about/page.tsx
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   ├── refund/page.tsx
│   ├── returns/page.tsx
│   ├── shipping/page.tsx
│   ├── disclaimer/page.tsx
│   ├── accessibility/page.tsx
│   └── api/
│       ├── products/route.ts   # import from lib/data/products.ts
│       └── categories/route.ts
├── components/
│   ├── layout/Header.tsx
│   ├── layout/Footer.tsx
│   ├── layout/PaymentMarks.tsx # 6个真实本地支付品牌标识，统一尺寸与可访问标签
│   ├── layout/CookieBanner.tsx
│   ├── layout/LegalPage.tsx
│   ├── cart/CartDrawer.tsx
│   ├── home/                   # IndexHero, CategoryIndex, CurrentEdit, SelectionStandards, ClosingDispatch
│   ├── product/ProductCard.tsx
│   ├── product/ProductDetailClient.tsx # 画廊+变体+sticky add-to-cart
│   ├── animations/RevealOnScroll.tsx
│   ├── animations/MagneticButton.tsx
│   ├── ui/button.tsx           # CVA
│   ├── ui/badge.tsx
│   ├── ui/card.tsx
│   ├── ui/input.tsx
│   ├── ui/sheet.tsx
│   ├── ui/Toast.tsx
│   ├── ui/ResilientImage.tsx   # next/image + Shopify失败回退
│   └── Reveal.tsx              # shim → RevealOnScroll
├── config/site.ts              # 品牌配置, 6分类, 导航
├── lib/
│   ├── api/client.ts           # getProducts, getProduct
│   ├── api/types.ts            # 完整Product接口
│   ├── data/products.ts        # ★ 120个正式产品（每类20）
│   ├── data/external-products.ts
│   ├── seo/product.ts          # 产品metadata与Product JSON-LD
│   ├── store/cart.ts           # Zustand
│   ├── store/ui.ts
│   ├── format.ts
│   └── utils.ts
├── postcss.config.mjs
├── tsconfig.json               # "@/*": ["./*"]
└── package.json
```

---

## 设计标准达成情况

- [x] “Vitalis Supplement Index”编辑型电商视觉系统
- [x] @theme inline + 全局语义色 token
- [x] next/font/google 变量字体 (Instrument Serif + DM Sans)
- [x] 方角、细线分区、非卡片堆叠的平面布局
- [x] 首页5个叙事段落：Index Hero、Category Index、Current Edit、Selection Standards、Closing Dispatch
- [x] 首页和About仅使用真实在售目录商品图，不再使用泛健康Unsplash图
- [x] 删除虚构评价、站点评分、GMP/ISO/第三方检测及创始人故事
- [x] Header、Footer、Cookie、Toast、Cart Drawer、Shop、PDP、Cart、Checkout、About、Legal统一设计
- [x] Framer Motion动效遵守prefers-reduced-motion
- [x] lucide-react图标与CVA UI组件库

---

## 已修复问题

1. API路由读不存在的 `data/products.json` → 改为 `import { products } from '@/lib/data/products'`
2. API types.ts 与 products.ts 接口不匹配 → 更新为完整 Product 接口
3. tags 字段类型不一致（Array vs String）→ 兼容处理

---

## 构建状态

```
17个静态生成单元，0错误
┌ ○ /                    4.05 kB   156 kB
┌ ○ /shop                49.3 kB   201 kB
┌ ƒ /product/[id]        4.16 kB   151 kB
┌ ○ /sitemap.xml          142 B     103 kB
┌ ○ /robots.txt           142 B     103 kB
✅ 通过
```

---

## TODO

- [ ] 部署 AWS Amplify（需 deploy-config.json）
- [x] sitemap.xml + robots.txt（130条URL）
- [x] 产品页 JSON-LD 结构化数据
- [x] 全站 next/image + AVIF/WebP + Shopify失败回退
- [x] 产品目录精简（120个，每类20；927个原始产品已备份）

## 2026-07-22 续接验证

- `npm test`: 12/12 PASS
- `npx tsc --noEmit`: PASS
- `npm run build`: PASS，产品页保持按请求SSR
- 数据: 正式目录120件、6分类各20；927件备份唯一ID/slug完整；入选对象与备份逐字段一致
- HTTP: sitemap 127条、API 120件、robots 200、产品JSON-LD 200、已移除商品404
- 图片: 927张主图全部成功探测；入选主图最低1200×1200；每类2件共12件人工抽检均与标题对应
- 浏览器: 六个Shop分类均显示20件；桌面首页、产品画廊、移动端sticky加购、Cart与Checkout回归通过
- 已知本地现象: Shopify上游偶发令Next图片优化器返回500/504，`ResilientImage`会回退到可见的Shopify CDN原图

## 2026-07-23 Supplement Index 全站改造

- 设计规格：`nextjs/docs/superpowers/specs/2026-07-23-vitalis-supplement-index-redesign-design.md`
- 实施计划：`nextjs/docs/superpowers/plans/2026-07-23-vitalis-supplement-index-redesign.md`
- 视觉方向：现代营养品买手指南 × 高设计感百货目录；暖纸底、墨绿文本、钴蓝/荧光黄绿/珊瑚色编辑块
- 保持不变：120个产品、6分类各20、产品URL、`/api/products`、产品SEO/JSON-LD、Zustand购物车数据结构、927件备份
- 真实性清理：首页虚构testimonial、站点评分、GMP/ISO/第三方检测、创始人/实验室故事和Brewleaf残留邮箱已移除
- `npx tsc --noEmit`: PASS
- `npm test`: 13/13 PASS
- `npm run build`: PASS
- HTTP抽检：首页/Shop/PDP均200，不存在PDP为404，sitemap为127条，PDP canonical与JSON-LD存在
- `rg "<img" app components`: 0
- 未部署；Google Rich Results与Search Console仍需部署后执行

## 2026-07-23 支付标识优化

- 将页脚支付标识统一为 Visa、Mastercard、American Express、Discover、PayPal、Apple Pay 六个真实本地 SVG 资产。
- 资产来源记录：`nextjs/public/payment-icons/README.md`；组件：`nextjs/components/layout/PaymentMarks.tsx`。
- 统一规格：46×30 白色容器、38×24 品牌图、8px 间距，支持移动端换行，并增加可访问的 `Payment methods` 分组标签。
- 保持支付状态真实：本轮仅优化品牌展示，不声称支付网关已经接通。
- `npx tsc --noEmit`: PASS
- `npm test`: 14/14 PASS
- `npm run build`: PASS
- `rg "<img" app components`: 0
- 本地生产预览：`http://127.0.0.1:41083/` 返回 200。
- 视觉 QA：已通过 Playwright 生成桌面 1440×900 与移动端 390×844 浏览器截图，支付标识无裁切、变形或错位；该轮原始临时截图随后过期，历史正式对比未完成。最新页脚排版轮次已使用新截图完成对照并通过。

## 2026-07-23 页脚排版优化

- 设计规格：`nextjs/docs/superpowers/specs/2026-07-23-vitalis-footer-layout-refinement-design.md`
- 实施计划：`nextjs/docs/superpowers/plans/2026-07-23-vitalis-footer-layout-refinement.md`
- 桌面页脚改为紧凑的两区编辑目录：品牌区与导航区之间增加细分隔线，导航区使用宽分类列 + Support + Legal 三轨网格。
- 主内容桌面垂直内边距由80px缩减为56px；品牌字标、说明、CTA和所有链接的行距统一收紧。
- 移动端分类单列排列，Support/Legal并排；支付标识仍完整显示且无横向溢出。
- `npm test`: 15/15 PASS
- `npx tsc --noEmit`: PASS
- `npm run build`: PASS
- 浏览器回归：桌面1279px与移动390px截图通过；前后对照为 `nextjs/output/playwright/vitalis-footer-comparison.png`。
- 最新 `nextjs/design-qa.md`: `final result: passed`。

## 2026-07-23 政策与合规内容校正

- 对标 Ritual、Thorne 的政策信息架构，并以 FTC、FDA、Colorado Privacy Act、CCPA 与 ADA 官方材料作为基线。
- 新增 `Shipping Policy`、`Health & Product Disclaimer`、`Accessibility` 三个页面；sitemap 从127条更新为130条。
- 重写 Privacy、Terms、Returns、Refund，全部与“目录预览、支付关闭、结账不提交”这一真实经营状态一致。
- 删除未配置或无法证明的 Stripe/PayPal、USPS/UPS/FedEx、分析Cookie、定期安全审计、1–2天处理、7天退货、$5.99退货费和免费换货承诺。
- Cookie Banner 改为本地浏览器存储告知，不再虚构个性化或流量分析；支付标识明确标注为预览且结账关闭。
- 产品页不再将来源店铺的配送/30天退货文案展示为 Vitalis 承诺；评价改标为来源列表评价，并增加醒目的来源与健康免责声明。
- 完整审计与上线阻塞项：`nextjs/docs/policy-readiness-audit-2026-07-23.md`。
- `npm test`: 16/16 PASS
- `npx tsc --noEmit`: PASS
- `npm run build`: PASS（20个构建路由单元）
- 本地生产HTTP：7个政策页面与sitemap均200，不存在产品404，sitemap恰好130条。
- 上线前仍须由业务方/律师确认卖方主体和真实地址、支付与履约服务商、配送时效、退货窗口/费用、生产数据流和120件商品逐条健康宣称证据。政策免责声明不能替代宣称证据。

---

## 启动命令

```powershell
cd "D:\site-factory\sites\site-001-health-supplements\nextjs"
npx next build
npx next dev -p 3001
```

---

## 续接提示词

```
你正在续接 Site-001 Vitalis 健康保健品独立站项目。

项目路径：D:\site-factory\sites\site-001-health-supplements\nextjs\
交接文档：D:\site-factory\HANDOVER-S001.md
构建标准：D:\site-factory\BUILD-STANDARDS.md
错误日志：D:\site-factory\ERROR-LOG.md

当前状态：
- 120个精选真实产品（原927个完整备份，来源为5个Shopify店铺）
- 6个分类，每类20个产品
- Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- 设计方向为Supplement Index编辑型电商（Instrument Serif + DM Sans、flat ruled layout、真实产品图）
- 构建通过，20个路由单元（含sitemap/robots/icon）

API架构：
- app/api/products/route.ts 直接 import from lib/data/products.ts
- 客户端通过 lib/api/client.ts 调用 /api/products

产品数据接口：
interface Product { id, title, slug, description, longDescription, price, images[], category, categorySlug, tags[], rating, reviewCount, variants[], materials[], specs{}, shippingInfo, returnsInfo, reviews[] }

请先阅读 HANDOVER-S001.md 和 BUILD-STANDARDS.md，然后告诉我你想做什么。
```

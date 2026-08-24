# Site-003 Organize Home — 最终交接

> 更新时间：2026-07-23（Asia/Shanghai）  
> 项目：`D:\site-factory\sites\site-003-home-organization\nextjs\`

## 当前结论

Site-003 已完成本轮续建并通过生产构建、自动化测试、浏览器验收和五项 Factory 自审。代码已进入“等待部署资料”阶段；本轮没有部署，也没有创建 Git 仓库。

## 品牌与技术

| 项目 | 当前实现 |
|---|---|
| 品牌 | Organize Home；暖调、克制、有秩序、具体、实用 |
| 受众 | 美国 28–45 岁都市租住者与年轻家庭 |
| 配色 | paper `#FAF8F5`、ink `#27231F`、terracotta `#9A5C45`、sage `#5F765D` |
| 字体 | Space Grotesk + Inter，`next/font/google` variable 模式 |
| 框架 | Next.js 15.5.21、React 19、Tailwind v4、Zustand 5 |
| UI/动效 | Framer Motion、Lucide React、CVA、clsx、tailwind-merge |
| 安全审计 | `npm audit`：0 vulnerability |

## 产品目录

- 总数严格为 120；六类各 20。
- 全局来源严格为 AliExpress 48、Amazon 36、Shopify 36；每类固定 8/6/6。
- 类目：`kitchen`、`bathroom`、`storage`、`office`、`closet`、`garage`。
- 每件商品至少两张同源图片、正价格、可用变体、足够描述及材质/规格。
- 120/120 主图已通过 HTTP 200 与图片 MIME 验证。
- 公开商品 ID 为稳定的不透明 ID；来源 URL、外部 ID 和抓取记录只保存在内部 manifest，不经 API 返回。
- 首页使用 3 条可追溯 Amazon 评价摘要；`verified` 与地点仅在来源明确时出现。

数据结构：

- 单一业务入口：`lib/data/index.ts` 导出的 `allProducts`。
- Shopify 数据：`lib/data/products.ts`。
- AliExpress/Amazon 数据：`lib/data/external-products.ts`。
- 内部来源审计：`lib/data/product-source-manifest.ts`。
- `data/products.json` 与 `data/categories.json` 仅为 Factory 自审快照，由 `npm run review:export` 生成，不是第二套业务数据源。

## 已实现页面与功能

- 首页严格 8 段：Hero、Trust Bar、Category Tiles、Featured（4 件）、Guides、Brand Proof、Brand Story、Reviews。
- Shop 支持 `cat`、`sort`、`q`、组合筛选、URL 保留、分类计数、排序、加载/错误/空状态。
- Header 含公告栏、六分类、搜索、账户原型入口、购物车与 AnimatePresence 移动菜单。
- ProductCard 含双图 hover、条件 badge/划线价、评分、Quick Add 与 Toast。
- CartDrawer 为居中 `max-w-lg` 弹窗，含焦点圈定、数量、删除、空状态、继续购物和结账入口。
- `/account` 是不传输、不持久化凭据的登录/注册演示；无 `/api/auth`。
- `/returns` 与 `/refund` 分离；Checkout 明确为演示，不处理真实支付。
- 产品 JSON-LD、canonical、Open Graph、动态 sitemap、robots 与页面 metadata 已完成。
- Cookie 偏好使用 localStorage，并可从 Footer 重新打开。

主要路由：`/`、`/shop`、`/product/[id]`、`/about`、`/guides`、`/account`、`/cart`、`/checkout`、`/returns`、`/refund`、`/privacy`、`/terms`、`/api/products`、`/api/categories`、`/sitemap.xml`、`/robots.txt`。

生产构建生成 139 个静态页面，其中 120 个产品页为 SSG。

## 验证证据

- 自动化测试：57/57 PASS。
  - Catalog 22
  - API 13
  - Foundation 4
  - Page contracts/content 10
  - Shop behavior 8
- `npm run lint` PASS。
- `npm run typecheck` PASS。
- `npm run build` PASS；Next.js 15.5.21，139/139 页面生成。
- `npm audit --audit-level=moderate` PASS，0 vulnerability。
- Factory 自审：reality-probe、state-lint、design-reviewer、content-writer（audit-only）、seo-optimizer（audit-only）全部 PASS。
- Playwright 覆盖：移动菜单、搜索、组合筛选、排序、空状态、Quick Add/Toast、购物车数量/删除/空态、Account 演示、Cookie 持久化与重新打开、产品 JSON-LD。
- 375、768、1440 三档视口页面级横向溢出均为 0；控制台 0 error / 0 warning。

截图：

- `output/playwright/home-mobile-375-final.png`
- `output/playwright/home-tablet-768-final.png`
- `output/playwright/home-desktop-1440-final.png`

自审报告位于项目根目录：

- `reality-probe-report.json`
- `state-lint-report.json`
- `design-review-report.json`
- `content-writer-report.json`
- `seo-report.json`

## 关键实现说明

- Header 使用 `position: sticky`，本身占据文档流，所以 `<main>` 不再重复添加 `pt-16`；浏览器测得 Header 与 Hero 间距为 0。`BUILD-STANDARDS.md` 的 `pt-16` 规则只适用于脱离文档流的 fixed Header。
- SEO 自审使用 audit-only，避免旧服务用 `example.com` 覆盖 App Router 的 `app/sitemap.ts` 和 `app/robots.ts`。
- Content Writer 使用 audit-only，只检查 120 件商品描述与页面 JSON-LD，不生成或改写 AI 文案。
- Next 的传递依赖通过 overrides 固定为 `postcss 8.5.22`、`sharp 0.35.3`；已用全量测试与生产构建验证兼容性。

## 常用命令

```powershell
cd "D:\site-factory\sites\site-003-home-organization\nextjs"
npm run review:export
node --test tests\catalog.test.mjs
npm run test:api
npm run test:foundation
npm run test:pages
npm run lint
npm run typecheck
npm run build
npm run start -- -p 3003
```

## 2026-07-23 Footer 支付标识优化

- 新增并固定 `react-icons 5.7.0`，使用维护中的 Font Awesome 支付品牌图标替换手绘近似 SVG。
- Footer 继续展示 Visa、Mastercard、American Express、Discover、PayPal、Apple Pay 六种方式；统一放入 `52×34px` 暖白色卡片，不再降低整组透明度。
- 支付方式改为带可见标题的语义列表，每个标识保留屏幕阅读器名称；信息展示不具备交互行为。
- 移动端固定为 3×2 网格，避免第五项后单独换行；`sm` 以上恢复单行并靠右对齐。
- 浏览器验收：375px 与 1440px 均显示 6 个标识，无页面级横向溢出，控制台 0 error / 0 warning。
- 截图：
  - `output/playwright/payment-marks-desktop.png`
  - `output/playwright/payment-marks-mobile.png`
- 验证：Foundation 4/4、lint、typecheck、生产构建 139/139、`npm audit --audit-level=moderate` 0 vulnerability。

## 2026-07-23 七天退货政策与评论对齐

- 全站退货申请期限统一为送达后 7 个自然日，唯一配置入口为 `config/site.ts` 的 `returnsWindowDays`。
- 首页 Trust Bar、商品详情、`/returns`、`/refund` 和 `/terms` 均引用或明确遵循同一 7 天口径；退货申请、资格审核与退款到账被清楚区分。
- `/returns` 记录上线前仍需确定的退货运费、排除商品、补货费、客服渠道和退货地址，不把开发稿误写为已生效商业政策。
- `/privacy` 与 Cookie Banner 明确当前仅保存本地偏好，未启用可选分析；账户、结账、Newsletter 和支付均保持演示边界。
- 公告栏、Trust Bar、商品详情与 Footer 将配送、结账和支付方式标为 planned/preview，避免暗示当前可接受真实订单或付款。
- 首页三张评论卡桌面端作者区固定为统一 120px，高度与分隔线实测完全对齐；移动端保留自然高度。
- 最终浏览器验收：1440px 与 375px 无页面级横向溢出，三张评论作者区存在，控制台 0 error / 0 warning。
- 最终截图：
  - `output/playwright/policy-audit/01-home-trust.png`
  - `output/playwright/policy-audit/02-home-reviews-desktop-final.png`
  - `output/playwright/policy-audit/03-home-reviews-mobile-final.png`
  - `output/playwright/policy-audit/04-footer-desktop.png`
  - `output/playwright/policy-audit/05-returns-final.png`
  - `output/playwright/policy-audit/06-refund-final.png`
  - `output/playwright/policy-audit/07-terms-final.png`
  - `output/playwright/policy-audit/08-privacy-final.png`
- 验证：自动化测试 57/57、lint、typecheck、生产构建 139/139、`npm audit --audit-level=moderate` 0 vulnerability。
- 本次为政策一致性与真实性审查，不等同于特定司法辖区的法律意见；上线前仍需用真实公司、履约、支付和客服资料完成法律/运营复核。

## 部署前仍需用户提供或确认

1. 经业务确认的配送地区、配送时效、退货目的地、退货运费、排除品类、补货费、税费、退款处理时限和隐私供应商。
2. AWS Amplify 凭据/配置及正式部署授权。
3. 若启用真实交易：支付方案与密钥；若启用账户：认证服务、身份验证流程与数据保留规则。
4. 如需电话支持，提供正式企业电话；当前网站只公开邮件支持，不虚构电话渠道。

RAMIREZ TRADE LLC、企业邮寄地址、`support@ramireztrade.com` 和 `ramireztrade.com` 已于 2026-08-03 写入统一站点配置。其余资料到位前，不连接真实支付/认证，也不执行部署。

## 2026-08-03 企业身份与联系信息集成

- 前台品牌继续使用 Organize Home；网站运营主体明确为 RAMIREZ TRADE LLC。
- 统一配置入口：`config/site.ts` 的 `siteConfig.company`，包含法定名称、企业邮寄地址、客服邮箱和正式域名。
- 生产 canonical 与 Open Graph URL 默认使用 `https://ramireztrade.com`；仍允许 `NEXT_PUBLIC_SITE_URL` 覆盖。
- 新增 `/contact`，公开 `support@ramireztrade.com` 和企业邮寄地址，并明确该地址不能在未取得书面退货指示时作为退货目的地。
- Footer 新增 Contact 入口、运营主体、语义化地址、客服邮件和 RAMIREZ TRADE LLC 版权信息；支付标识保持原设计。
- Terms、Privacy、Returns、Refund、Shipping、Order Issues、Warranty 和 Accessibility 均改为引用统一客服配置；政策审核日期更新为 2026-08-03。
- sitemap 已纳入 `/contact`；本次生产构建生成 145/145 页面。
- 自动化验证：60/60 PASS（Catalog 22、API 13、Foundation 6、页面与内容 11、Shop 8）；lint、typecheck PASS；生产依赖审计 0 vulnerability。
- 浏览器验收：`/contact` HTTP 200；canonical 为 `https://ramireztrade.com/contact`；375px 与 1440px 无横向溢出；Terms/Privacy 不再保留“公司联系信息仍缺失”的旧占位；控制台 0 error / 0 warning。
- 最终截图：
  - `output/playwright/company-identity/01-contact-desktop.png`
  - `output/playwright/company-identity/02-footer-desktop.png`
  - `output/playwright/company-identity/03-contact-mobile.png`
  - `output/playwright/company-identity/04-footer-mobile.png`
- 个人身份、住宅、税务和信用资料未写入应用源码、页面、测试值、截图或本交接文档；Foundation 增加运行时代码敏感字段回归检查。

## 2026-07-23 政策套件补强（方案 B）

- 新增 5 个独立政策/帮助路由：`/shipping`、`/order-issues`、`/warranty`、`/review-policy`、`/accessibility`；连同 `/returns`、`/refund`、`/privacy`、`/terms`，当前共有 9 个公开政策页面。
- `/returns` 补齐换货、损坏/错发/缺件、未经授权退件、7 天申请期限与审核通过的区别；`/refund` 补齐检查、原支付方式、商户处理与银行到账边界。
- `/terms` 补齐资格、商品与价格、订单/付款/税费、取消、运输、第三方链接、知识产权、免责声明和不可放弃的法定权利；`/privacy` 改为按当前实现列出数据清单、用途、共享、保留、安全、儿童隐私、浏览器信号和州级权利。
- Cookie Banner 改为必要设置单选模式：当前仅保存 `organize-home:cookie-preference:v1=necessary`，不再展示或保存未启用的可选分析同意。
- 首页与商品页的评价标识由 `Verified purchase` 改为 `Verified on source marketplace`，并新增公开的评价来源、节选方式和无激励说明，避免让访客误认为评价来自 Organize Home 订单。
- Footer 的 Help/Legal 信息架构已覆盖配送、订单问题、保修、无障碍、评价透明度和 Cookie 信息；动态 sitemap 同步覆盖全部新增路由。
- 生产构建：Next.js 15.5.21，144/144 页面生成；9 个政策路由、sitemap 和 robots 均实测 HTTP 200。
- 自动化验收：57/57 PASS；lint、typecheck PASS；`npm audit --omit=dev` 为 0 vulnerability；浏览器控制台 0 error / 0 warning。
- 浏览器实测：1440px 与 375px 均无页面级横向溢出；桌面三张评价卡高度均为 347px，移动端三张卡均无内容溢出；必要 Cookie 设置可保存并关闭横幅。
- 最终截图：
  - `output/playwright/policy-suite/08-cookie-final.png`
  - `output/playwright/policy-suite/09-review-policy-final.png`
  - `output/playwright/policy-suite/10-review-policy-mobile.png`
  - `output/playwright/policy-suite/11-reviews-mobile.png`
  - `output/playwright/policy-suite/12-cookie-mobile.png`
  - `output/playwright/policy-suite/13-review-label-desktop-final.png`
- 本轮属于政策完整性、一致性和真实性审查，不构成法律意见。经营主体、企业邮寄地址、客服邮箱和域名已于 2026-08-03 补齐；正式上线前仍须确认仓配时效、覆盖地区、退货目的地、退货运费承担、排除品类、税费、保修责任、支付处理方和隐私供应商，并完成法律/运营复核。

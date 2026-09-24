# Site Factory — 网站建设标准与审核规则

> **历史档案，不再作为当前执行规范。** 原 v1 内容保留溯源；当前标准见 [BUILD-STANDARDS.md](./BUILD-STANDARDS.md)，规则替代原因见 [FACTORY-RETROSPECTIVE-v11.md](./FACTORY-RETROSPECTIVE-v11.md)。下方“必须”仅表示历史要求。

> 本文档基于 SITE-002 "Brew & Leaf" 建站全过程总结。所有后续站点建设**必须**满足以下最低要求。

---

## 一、建站流程 (8阶段)

### 阶段0: 方案先行 (PRE-PLANNING) — 必须！

**在写任何代码之前，先完成完整的网站方案分析文档 `SITE-PLAN.md`。**

方案文档必须包含以下内容:

1. **品牌定位**
   - 品牌名称、域名
   - 目标受众（年龄/性别/收入/购买习惯）
   - 品牌调性关键词（3-5个形容词）
   - 竞品参考（2-3个参考站点）

2. **分类定义**
   - 4-7个产品分类，每个分类: slug / name / description / 目标产品数(≥20)
   - 分类逻辑说明（为什么这样分）

3. **产品抓取计划**
   - 速卖通(40%) / 亚马逊(30%) / Shopify(30%) 来源分配
   - 每个分类的搜索关键词
   - 每个分类目标数量
   - 图片验证方案（确保图片与产品对应）

4. **设计系统**
   - auto-design引擎配色方案选择（含fallback）
   - 字体选择（display + body，与品牌调性匹配）
   - 品牌风格关键词（如: 温暖大地/工业金属/极简纸质/自然清新）

5. **首页8区段内容规划**
   - 每个区段的具体文案（去AI化）
   - 每个区段的图标选择（lucide-react图标名）
   - 每个区段的图片来源（Unsplash关键词或产品图）
   - 评价内容（具体产品名+具体体验+具体地点）

6. **功能清单**
   - 必须实现的功能
   - 可选功能
   - 不实现的功能（明确排除）

7. **质量检查**
   - 对照BUILD-STANDARDS.md检查清单逐项确认

**审核规则:**
- [ ] SITE-PLAN.md 文件已创建
- [ ] 品牌名称已确定（非占位符）
- [ ] 4-7个分类已定义，每个有目标产品数
- [ ] 产品抓取来源已分配（速卖通/亚马逊/Shopify）
- [ ] 首页8区段内容已写具体文案
- [ ] 评价内容包含具体产品名和地点
- [ ] 设计系统已选择配色和字体
- [ ] **方案文档经用户确认后才开始写代码**

### 阶段1: 分类定义 (PLANNING)
**必须在抓取产品之前完成分类定义。**

1. 根据产品类别定义4-7个分类
2. 每个分类必须有: id, slug, name, description
3. 分类写入 `config/site.ts`
4. 导航链接基于分类生成

**审核规则:**
- [ ] 分类数量 4-7个
- [ ] 每个分类有描述
- [ ] 导航栏包含分类链接
- [ ] Shop页面有分类筛选pills

### 阶段2: 设计系统 (DESIGN_GENERATING)
**必须使用 auto-design 引擎生成独立品牌风格。**

1. 调用 `auto-design/engine.mjs` 生成色彩token + 字体
2. globals.css 使用 `@theme inline` 模式
3. 20+ 命名CSS class (metal-text/btn-brand/card-brand等)
4. 字体使用 `next/font/google` variable模式 (不用CDN link)

**审核规则:**
- [ ] globals.css 包含 `@theme inline`
- [ ] 包含20+命名class: metal-text, btn-brand, card-brand, divider-brand, glow-cta, skeleton-shimmer, link-underline, noise-overlay, glass, glass-dark, input-brand, section-elevated, prose-legal
- [ ] 字体通过 next/font/google 加载 (不用CDN `<link>`)
- [ ] 包含 `prefers-reduced-motion` 媒体查询
- [ ] 包含 `@keyframes` 动画定义
- [ ] 包含 `.line-clamp-1` 和 `.line-clamp-2`

### 阶段3: 产品抓取与分类 (PRODUCT_SOURCING)
**产品抓取后必须按分类导入，不能全部归为"external"。**

1. **先定义分类，再按分类去速卖通/亚马逊抓取产品**
2. 每个分类至少20个产品
3. 网站产品总数 ≥ 80
4. **产品图片必须与产品标题/描述对应** — 抓取时验证图片URL来自同一产品页面，不用通用图片或错位图片
5. **图片来源**: 速卖通(AliExpress)和亚马逊(Amazon)为主，Shopify /products.json 为辅
6. 产品数据写入 `lib/data/products.ts` 和 `lib/data/external-products.ts`
7. 导出 `allProducts` 合并数组

**审核规则:**
- [ ] 每个分类至少20个产品
- [ ] 网站产品总数 ≥ 80
- [ ] 没有产品的分类不存在
- [ ] categorySlug 与 config/site.ts 中的 slug 一致
- [ ] 每个产品有: id, title, price, images, categorySlug, rating, variants
- [ ] 产品图片URL来自同一产品页面 (图片与产品标题对应)
- [ ] 无"空标题产品"或"标题=Standard"的产品
- [ ] 产品图片可访问 (HTTP 200验证)

### 阶段4: 构建 (BUILDING)
**模板必须包含以下完整结构。**

#### 4.1 layout.tsx
- `next/font/google` variable模式 (display + body字体)
- `ToastProvider` 包裹
- `CookieBanner` 组件
- `Header` + `Footer` + `CartDrawer`
- `<main className="flex-1 pt-16">` (固定导航padding)
- `metadata` 导出 (title, description, openGraph)

#### 4.2 globals.css
- `@import "tailwindcss"`
- `:root` 色彩token (15+变量)
- `@theme inline` Tailwind映射
- 5+ `@keyframes` (shimmer, float, glow, slideUp, fadeIn)
- 20+ 命名class
- 滚动条样式
- `prefers-reduced-motion` 支持

#### 4.3 config/site.ts
- `siteConfig` (name, tagline, description, url, email, phone, address, shipping, legal)
- `categories` 数组 (4-7个分类)
- `navLinks` 数组 (分类链接 + Shop All + About)

#### 4.4 组件清单 (必须存在)

| 组件 | 路径 | 要求 |
|------|------|------|
| Header | `components/layout/Header.tsx` | 公告栏 + 导航(分类链接) + 搜索/用户/购物车 + AnimatePresence移动菜单 |
| Footer | `components/layout/Footer.tsx` | Newsletter + 5列 + 真实SVG支付图标(6种) + 联系信息(MapPin/Phone/Mail图标) |
| CookieBanner | `components/layout/CookieBanner.tsx` | localStorage consent + framer-motion动画 |
| ProductCard | `components/product/ProductCard.tsx` | hover换图 + quick-add overlay + badge + 评分 + 划线价 + Toast通知 + h-full |
| CartDrawer | `components/cart/CartDrawer.tsx` | 居中弹窗 + 弹簧动画 + 空状态 + 数量调整 + Remove按钮 + Continue Shopping |
| RevealOnScroll | `components/animations/RevealOnScroll.tsx` | framer-motion whileInView (不用IntersectionObserver) |
| MagneticButton | `components/animations/MagneticButton.tsx` | 磁吸hover效果 |
| Toast | `components/ui/Toast.tsx` | ToastProvider + useToast hook + AnimatePresence |
| Button | `components/ui/button.tsx` | 5变体(primary/secondary/outline/ghost/danger) + 4尺寸 + btn-brand sweep动画 |
| Reveal | `components/Reveal.tsx` | 兼容shim → re-export RevealOnScroll as Reveal |

#### 4.5 页面清单 (必须存在)

| 页面 | 路径 | 要求 |
|------|------|------|
| 首页 | `app/page.tsx` | 8区段 (见阶段5) |
| 商店 | `app/shop/page.tsx` | Suspense + useSearchParams + 分类过滤 + 排序 + pills |
| 产品详情 | `app/product/[id]/page.tsx` | 产品图片gallery + 变体选择 + 加入购物车 + 评价 |
| 购物车 | `app/cart/page.tsx` | 购物车列表 + 数量调整 + 结账按钮 |
| 结账 | `app/checkout/page.tsx` | 表单 + 订单摘要 |
| 关于 | `app/about/page.tsx` | 品牌故事 |
| 隐私 | `app/privacy/page.tsx` | 隐私政策 |
| 退款 | `app/refund/page.tsx` | 退款政策 |
| 条款 | `app/terms/page.tsx` | 服务条款 |
| 退货 | `app/returns/page.tsx` | 退货政策 |
| API产品 | `app/api/products/route.ts` | GET 支持 id/sort/category/limit 参数 |
| API分类 | `app/api/categories/route.ts` | GET 返回分类列表 |

#### 4.6 配置文件 (必须存在)
- `tsconfig.json` — paths: `{ "@/*": ["./*"] }` (不是 `./src/*`)
- `next.config.ts` — 不含 `output: 'export'`
- `postcss.config.mjs` — `@tailwindcss/postcss` 插件
- `package.json` — 依赖: next, react, react-dom, zustand, framer-motion, lucide-react, class-variance-authority, clsx, tailwind-merge

### 阶段5: 首页区段 (8个必须)

| # | 区段 | 必须包含 |
|---|------|----------|
| 1 | Hero | 标题 + 副标题 + CTA按钮 + 真实图片(Unsplash或产品图) + 滚动指示器 |
| 2 | Trust Bar | 4个信任信号 (Free Shipping / Secure / Returns / Rating) + 图标 |
| 3 | Category Tiles | 4个分类卡片 + 图片 + 图标 + 描述 + hover效果 |
| 4 | Featured Products | 4个产品卡片 (不是8个) + skeleton加载 + "View All"链接 |
| 5 | Brew Guides / Educational | 3篇指南/文章 + 阅读时间 + 图片 + hover效果 |
| 6 | Origins / Brand Proof | 3个产地/工坊/认证 + 图标 + 描述 |
| 7 | Brand Story | 标题 + 正文(2段具体内容) + 真实图片 + "Read More"按钮 |
| 8 | Reviews | 3条评价 + 星级 + 具体产品名 + 用户位置 |

**审核规则:**
- [ ] 8个区段全部存在
- [ ] Hero有真实图片 (不是文字占位)
- [ ] Featured Products最多4个 (不是8个)
- [ ] Reviews有具体产品名和用户位置
- [ ] Brand Story有真实图片
- [ ] Category Tiles有真实图片
- [ ] 所有section使用RevealOnScroll动画
- [ ] 无AI味文案 (不用"Discover something special"等通用语句)

### 阶段6: 自审 (SELF_REVIEW)
**5个Agent必须全部运行。**

| Agent | 类型 | 检查项 |
|-------|------|--------|
| reality-probe | 阻塞 | 依赖/构建/数据/前端接线/枚举一致性 |
| state-lint | 阻塞 | 阶段顺序/UTF-8/产物存在/心跳 |
| design-reviewer | 非阻塞 | WCAG对比度/字体/间距/组件/动画 |
| content-writer | 非阻塞 | 描述长度/JSON-LD/SEO标题 |
| seo-optimizer | 非阻塞 | Meta标签/图片alt/URL/内链/sitemap |

### 阶段7: 部署准备 (READY_FOR_DEPLOY)
**不自动部署，等待用户提供资料。**

用户需提供:
1. 公司资料 (名称/地址/电话/邮箱)
2. AWS凭证 (Access Key / Secret Key / Region)
3. 域名
4. 支付密钥 (Stripe / PayPal)

部署流程:
```
validate.mjs → deploy.mjs → Git push → AWS Amplify Console
```

---

## 二、支付图标标准

**必须使用独立React SVG组件，不用dangerouslySetInnerHTML。**

6种支付方式:
1. **Visa** — 白底 + #1434CB品牌色 + 完整字母路径
2. **Mastercard** — 白底 + 双圆重叠 (#EB001B + #F79E1B)
3. **AMEX** — #1F72CD蓝底 + AMEX文字
4. **Discover** — 白底 + #FF6000橙色圆圈
5. **PayPal** — 白底 + 双P路径 (#003087 + #009CDE)
6. **Apple Pay** — 黑底 + Apple logo + Pay文字

---

## 三、Shop页面标准

1. **Suspense包裹** — `useSearchParams` 必须在 `<Suspense>` 内
2. **分类过滤** — URL `?cat=slug` 参数 + pills筛选
3. **排序** — Featured / Price Low-High / Price High-Low / Top Rated
4. **面包屑** — Home / 分类名
5. **产品网格** — `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8`
6. **空状态** — "No products found" + "View All Products"按钮
7. **产品计数** — 显示当前分类产品数量

---

## 四、购物车标准

1. **居中弹窗** — 不用右侧滑出
2. **弹簧动画** — `type: "spring", damping: 25, stiffness: 300`
3. **遮罩层** — `bg-black/70 backdrop-blur-sm`
4. **空状态** — ShoppingBag图标 + "Your cart is empty" + "Start Shopping"按钮
5. **数量调整** — +/- 按钮 + 数量显示
6. **Remove按钮** — Trash2图标 + hover变红
7. **Footer** — Subtotal + "Shipping calculated at checkout" + Checkout按钮 + Continue Shopping
8. **max-w-lg** — 最大宽度居中

---

## 五、文案标准 (去AI化)

### 禁止使用
- "Discover something special"
- "Quality craftsmanship meets modern design"
- "Curated collection"
- "2,000+ happy customers"
- "Premium quality at a fair price"
- 通用形容词: premium, curated, handcrafted (无具体证据时)

### 必须使用
- 具体数字: "847 verified reviews" (不是"thousands")
- 具体地点: "Portland, OR" (不是"United States")
- 具体产品: "Gooseneck Kettle" (不是"our products")
- 具体体验: "spout control is unreal" (不是"great quality")
- 品牌故事: "Started in a Portland apartment" (不是"founded with a mission")
- 产地细节: "Arita porcelain, Tsubame-Sanjo kettles" (不是"sourced from Japan")

---

## 六、图片标准

1. **Hero** — 必须有真实图片 (Unsplash或产品图)，不用文字占位
2. **Category Tiles** — 每个分类卡片有真实图片
3. **Brand Story** — 有真实场景图片
4. **产品卡片** — hover换第二张图 (如有)
5. **Brew Guides** — 每篇指南有图片
6. **所有img标签** — 必须有 `alt` 属性
7. **懒加载** — 非首屏图片加 `loading="lazy"`

---

## 七、ERROR-LOG更新

### Error 13: 产品未按分类导入
- **Problem**: 60个外部产品全部标记为 categorySlug: 'external'，分类过滤无效
- **Fix**: 按产品标题关键词重新分配 categorySlug
- **Prevention**: 抓取后立即按分类导入，不要统一标记为"external"

### Error 14: useSearchParams未包裹Suspense
- **Problem**: Next.js构建报错 "useSearchParams() should be wrapped in a suspense boundary"
- **Fix**: 用 `<Suspense>` 包裹使用 `useSearchParams` 的组件
- **Prevention**: 任何使用 `useSearchParams` 的页面必须包裹 Suspense

### Error 15: 支付图标文字错位
- **Problem**: 使用 `dangerouslySetInnerHTML` 渲染SVG path导致文字错位
- **Fix**: 改用独立React SVG组件
- **Prevention**: 不用 `dangerouslySetInnerHTML` 渲染SVG，用JSX组件

### Error 16: 产品卡片高度不齐
- **Problem**: 同排产品卡片高度不一致
- **Fix**: motion.div 和 Link 添加 `h-full` class
- **Prevention**: ProductCard 外层容器和Link都加 `h-full`

### Error 17: 购物车右侧滑出体验差
- **Problem**: 购物车从右侧滑出，在小屏幕上不好看
- **Fix**: 改为居中弹窗模式
- **Prevention**: 购物车使用居中弹窗 (`flex items-center justify-center`)

### Error 18: 首页产品卡片过多
- **Problem**: Featured Products显示8个产品，页面拥挤
- **Fix**: 减少到4个
- **Prevention**: 首页Featured Products最多4个

### Error 19: write工具截断长文件
- **Problem**: 使用write工具写入page.tsx时内容被截断
- **Fix**: 用Node.js脚本 (append.cjs) 分段写入
- **Prevention**: 长文件用Node.js脚本写入或分段写入

### Error 20: 首页内容空泛
- **Problem**: 首页只有Hero+产品+评价，缺少教育内容和品牌故事
- **Fix**: 增加Category Tiles、Brew Guides、Origins区段
- **Prevention**: 首页必须有8个区段 (见阶段5)

### Error 21: 产品图片与产品不对应
- **Problem**: 抓取的产品图片与产品标题/描述完全对不上，图片显示的是其他商品
- **Fix**: 抓取时验证图片URL来自同一产品页面，抓取后人工抽检10%产品图片是否匹配
- **Prevention**: 
  1. 速卖通/亚马逊抓取时，图片必须来自该产品的详情页（同ASIN/同商品ID）
  2. 不用通用图片或分类图片替代
  3. 抓取后运行图片验证脚本：检查图片URL是否包含产品ID
  4. 抽检：每批次随机抽取10%产品，人工查看图片是否与标题匹配

### Error 22: 产品数量不足
- **Problem**: 每个分类只有3-6个产品，网站总计不足80个
- **Fix**: 每个分类至少抓取20个产品，网站总计≥80个
- **Prevention**: 抓取前设定每分类目标数量(≥20)，抓取后验证总数≥80

### Error 23: 产品来源单一
- **Problem**: 产品全部来自同一个Shopify站点的/products.json，数据同质化
- **Fix**: 速卖通和亚马逊为主要抓取来源，Shopify为辅助来源
- **Prevention**: 抓取策略: 速卖通(40%) + 亚马逊(30%) + Shopify(30%)，多源混合确保多样性

---

## 八、建站检查清单 (每站必查)

### 构建前
- [ ] 分类已定义 (4-7个)
- [ ] 产品已按分类导入
- [ ] **每个分类至少20个产品**
- [ ] **网站产品总数 ≥ 80**
- [ ] **产品图片与产品标题对应 (抽检10%)**
- [ ] **产品来源: 速卖通(40%) + 亚马逊(30%) + Shopify(30%)**
- [ ] 设计token已生成
- [ ] globals.css包含@theme inline + 20+命名class

### 构建后
- [ ] `npm run build` 通过
- [ ] 13个路由全部编译成功
- [ ] 首页8个区段全部存在
- [ ] Shop页面分类过滤正常
- [ ] **每个分类点击后有≥20个产品**
- [ ] **抽检: 随机查看10个产品，图片与标题匹配**
- [ ] 购物车居中弹窗
- [ ] 支付图标为真实SVG组件
- [ ] Header导航包含分类链接
- [ ] Footer 5列 + 6种支付图标
- [ ] CookieBanner正常
- [ ] Toast通知正常
- [ ] 产品卡片高度对齐
- [ ] 无AI味文案

### 自审通过
- [ ] reality-probe: PASS
- [ ] state-lint: PASS
- [ ] design-reviewer: PASS或WARN
- [ ] content-writer: PASS或WARN
- [ ] seo-optimizer: PASS或WARN

---

## 九、反思与改进方向

### 本次建站(SITE-002)问题总结

1. **分类后置**: 先抓取产品再分类，导致60个产品标记为"external"需要重新分类
   → **改进**: 先定义分类，再按分类抓取

2. **文件截断**: write工具写入长文件时被截断，导致多次修复
   → **改进**: 长文件用Node.js脚本分段写入

3. **组件残留**: 旧组件文件(Nav/Footer/ProductCard)未清理，与新组件冲突
   → **改进**: 升级模板时同步删除旧组件

4. **支付图标**: 初版使用dangerouslySetInnerHTML导致文字错位
   → **改进**: 使用独立React SVG组件

5. **产品拥挤**: 首页8个产品卡片过于拥挤
   → **改进**: 首页最多4个产品卡片

6. **购物车体验**: 右侧滑出在小屏幕体验差
   → **改进**: 居中弹窗模式

7. **内容空泛**: 首页只有产品+评价，缺少教育内容和品牌深度
   → **改进**: 增加Category Tiles、Brew Guides、Origins区段

8. **文案AI味**: 初版文案通用化("Discover something special")
   → **改进**: 具体化文案(品牌名、地点、产品名、具体数字)

9. **产品图片错位**: 抓取的图片与产品标题完全对不上
   → **改进**: 速卖通/亚马逊抓取时验证图片来自同一产品页面，抓取后抽检10%

10. **产品数量不足**: 每个分类只有3-6个产品
   → **改进**: 每个分类≥20个产品，总计≥80个

11. **产品来源单一**: 全部来自同一个Shopify站点
   → **改进**: 速卖通(40%) + 亚马逊(30%) + Shopify(30%) 多源混合

### 后续改进方向
- 产品详情页升级到新设计系统
- 搜索功能实现
- 用户登录注册
- 支付集成(Stripe/PayPal)
- 产品评价系统
- 移动端导航优化
- next/image图片优化

---

**文档版本**: 1.0
**生成日期**: 2026-07-21
**基于站点**: SITE-002 "Brew & Leaf"
**适用范围**: 所有后续站点建设

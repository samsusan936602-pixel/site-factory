# Site Factory — 工厂级交接文档 v8.0

> 覆盖 Site-001 至 Site-013 全部建站经验、教训、流程优化。
> 用于在新对话中接续 Site-014+ 建站工作。
> 更新日期：2026-08-06

---

## 一、工厂总览

### 已完成站点（13站）

| ID | 目录 | 品类 | 端口 | 状态 | 完成日期 |
|----|------|------|------|------|---------|
| SITE-001 | site-001-health-supplements | 保健品 | 3200 | READY_FOR_DEPLOY | 2026-07-23 |
| SITE-002 | site-002-coffee-tea | 咖啡茶饮 | 3201 | READY_FOR_DEPLOY | 2026-07-19 |
| SITE-003 | site-003-home-organization | 家居收纳 | 3203 | READY_FOR_DEPLOY | 2026-07-23 |
| SITE-004 | site-004-smart-home | 智能家居 | 3204 | DEPLOY_PREP | 2026-07-27 |
| SITE-005 | site-005-educational-toys | 教育玩具 | 3205 | READY_FOR_DEPLOY | 2026-07-23 |
| SITE-006 | site-006-mens-jewelry | 男士珠宝 | 3206 | READY_FOR_DEPLOY | 2026-07-29 |
| SITE-007 | site-007-personalized-gifts | 个性化礼品 | 3207 | READY_FOR_DEPLOY | 2026-07-30 |
| SITE-008 | site-008-functional-beverages | 功能性饮品 | 3208 | READY_FOR_DEPLOY | 2026-07-31 |
| SITE-009 | site-009-natural-body-care | 天然洗护 | 3209 | READY_FOR_DEPLOY | 2026-08-03 |
| SITE-010 | site-010-garden-seeds | 园艺种子 | 3210 | READY_FOR_DEPLOY | 2026-08-04 |
| SITE-011 | site-011-sleep-bedding | 睡眠 & 床品配件 | 3211 | READY_FOR_DEPLOY | 2026-08-05 |
| SITE-012 | site-012-gaming-peripherals | 游戏外设 | 3212 | READY_FOR_DEPLOY | 2026-08-06 |
| SITE-013 | site-013-yoga-fitness | 瑜伽健身配件 | 3213 | READY_FOR_DEPLOY | 2026-08-06 |

---

## 二、SITE-013 建站复盘 — 问题与教训

### 2.1 SITE-013 实现了真正的设计差异化（v7.0目标达成）

SITE-013 是第一个真正实现 >60% 设计差异化的站点：

| 维度 | SITE-001~012 | SITE-013 |
|------|-------------|----------|
| Header | 全站 sticky top bar | **Floating Pill Nav**（圆角浮动胶囊，blur背景） |
| ProductCard | 全站 图+标题+价格+quick-add | **Material Badge + Curved Price Tag**（弧形价格标签） |
| CartDrawer | 全站居中弹窗 | **Bottom Sheet**（底部滑入） |
| 图片 | 全站 Shopify CDN | **本地化 public/products/**（530张零CDN依赖） |
| Shop切换 | Link全页刷新 | **AnimatePresence + staggered reveal** |
| 签名元素 | 大多数站无 | **Breath Wave + Asana Number System** |

**遮logo遮颜色测试：PASS** — Floating Pill Nav + Bottom Sheet CartDrawer + Curved Price Tag 三项足以辨认。

### 2.2 SITE-013 遇到的问题

| 问题 | 原因 | 影响 | 修复 |
|------|------|------|------|
| General Sans 不在 next/font/google | 该字体不在 Google Fonts | dev server 500 | 换成 Outfit |
| Shopify URL优化函数生成 .jpgg 后缀 | 字符串拼接逻辑错误，extension重复 | 所有优化图片 404 | 废弃优化函数，改为本地化图片 |
| ProductCard图片hover才显示 | opacity:0 + loading="lazy"，视口外不触发onLoad | 首屏产品图不可见 | loading="eager" + 移除opacity门控 + useRef检查缓存 |
| Shop分类切换无动画 | 用`<Link>`导致全页刷新 | 用户体验差 | 改为`<button>` + `router.push()` + AnimatePresence |
| npm install 超时/损坏 | node_modules复制失败 | next二进制缺失 | 删除后重新 npm install |
| PowerShell无法执行带正则的node -e | 反斜杠转义被bash/PowerShell层吃掉 | 无法快速测试 | 写.cjs文件代替inline -e |
| 图片下载脚本超时 | 530张图分批下载，总时长>10min | 脚本被kill | 分多次运行，已下载的跳过 |
| resistance-bands仅7个产品 | Shopify源中band品类少 | 分类不达标 | 接受（源数据有限，非过滤问题） |

### 2.3 新增教训（Error 101-108）

| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 101 | **next/font/google字体必须先验证存在** | General Sans不在Google Fonts | 选字体前在Google Fonts验证；备选：Outfit/DM Sans/Plus Jakarta Sans |
| 102 | **产品图片必须本地化** | CDN依赖导致加载慢/不可靠/跨域问题 | 抓取后下载到 public/products/，products.ts用本地路径 |
| 103 | **ProductCard图片不用opacity门控** | loading="lazy" + opacity:0 导致视口外图片不可见 | 首屏产品用loading="eager"，skeleton用z-index覆盖而非opacity控制 |
| 104 | **Shop分类切换用button+router.push** | `<Link>`导致全页刷新丢失滚动位置 | `<button onClick>` + `router.push()` + AnimatePresence过渡 |
| 105 | **不写Shopify URL优化函数** | 字符串拼接容易出错（.jpgg） | 直接用原图或本地化，不动态拼接URL |
| 106 | **PowerShell中不执行带正则的node -e** | 反斜杠被shell层吃掉 | 写.cjs文件代替inline命令 |
| 107 | **图片下载脚本支持断点续传** | 530张图下载超时被kill | 已下载文件跳过，脚本可多次运行 |
| 108 | **dev server启动15秒足够** | 之前等120-180秒浪费时间 | `Start-Sleep -Seconds 15` 后直接验证 |

---

## 三、13站设计系统总览（新站必须差异度>60%）

| 站点 | 色板 | 字体 | Hero布局 | 签名特征 |
|------|------|------|---------|---------|
| 001 | 暖绿+米白 | DM Sans + Instrument Serif | — | — |
| 002 | 咖啡棕+奶油 | Playfair Display + Inter | — | — |
| 003 | 暖棕+米白 | Space Grotesk + Inter | — | — |
| 004 | 科技灰+蓝 | Geist + Geist Mono | 左右分栏 | — |
| 005 | 橄榄绿+暖白 | Outfit + JetBrains Mono | — | — |
| 006 | Slate+Terracotta | Sora + DM Sans | 全屏满铺编辑式 | — |
| 007 | Plum+Champagne | Cormorant Garamond + Figtree | Z轴堆叠+左渐变 | — |
| 008 | Navy+Copper | Bricolage Grotesque + Hanken Grotesk | Diagonal Split | — |
| 009 | Dark Teal+Amber | Newsreader + Manrope | Grid Collage | — |
| 010 | Forest+Gold+Linen | Spectral + Plus Jakarta Sans | Minimal Editorial | Seed Catalog编号 |
| 011 | Cream+Navy+Brass | Lora + Mulish | Text-Driven | Night Sky渐变条 |
| 012 | Charcoal+Electric Green | Chakra Petch + Lexend | Full-width dynamic | Cyberpunk grid + forge strip |
| 013 | Sage+Clay+Bone | Fraunces + Outfit | Parallax layered | Breath Wave + Asana Numbers + Floating Pill Nav + Curved Price Tag |

### 已用字体（24种）
DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, **Fraunces**, **Outfit(dup)**

### 已用配色（13种）
1. 暖绿+米白 / 2. 咖啡棕+奶油 / 3. 暖棕+米白 / 4. 科技灰+蓝 / 5. 橄榄绿+暖白 / 6. Slate+Terracotta / 7. Plum+Champagne / 8. Navy+Copper / 9. Dark Teal+Amber / 10. Forest+Gold+Linen / 11. Cream+Navy+Brass / 12. Charcoal+Electric Green / 13. Sage+Clay+Bone

### ⚠️ 设计差异化策略（v8.0 确认）
**SITE-013 证明了差异化可行。** 关键不是换色换字，而是：
1. **Header结构必须不同** — Floating Pill / 侧边栏 / 底部固定 / 全屏菜单
2. **ProductCard结构必须不同** — 价格位置/图片形状/hover效果/卡片轮廓
3. **CartDrawer结构必须不同** — 居中弹窗/底部滑入/侧边滑入/全屏
4. **每站2个签名视觉元素** — 只在该站出现的独特设计，贯穿多个页面
5. **图片本地化** — 不再依赖外部CDN

### 推荐新方向（SITE-014+，可选不强制）
- 深酒红+米白 (Burgundy + Ivory)
- 灰白+电光蓝 (Silver + Electric Blue)
- 暖灰+玫瑰金 (Warm Gray + Rose Gold)
- 砖红+沙石 (Brick + Sandstone)
- 午夜蓝+珊瑚 (Midnight Blue + Coral)
- 炭黑+琥珀 (Charcoal + Amber)

---

## 四、v8.0 核心改进 — 图片本地化标准

### 4.1 问题诊断（SITE-001~012）

前12站全部依赖 Shopify CDN 图片，导致：
1. 加载慢 — 跨域请求 + 大图未优化
2. 不可靠 — CDN图片可能被删除/变更
3. URL优化函数容易出错 — SITE-013的shopifyImageUrl生成了.jpgg
4. 开发体验差 — 需要网络才能看到图片

### 4.2 v8.0 强制规则

**SITE-014+ 所有产品图片必须本地化到 `public/products/`**

流程：
1. 抓取 Shopify 产品数据（products.json）
2. 过滤/分类/生成 products.ts（用CDN URL）
3. **运行 download-images.cjs 下载所有图片到 public/products/**
4. **重写 products.ts，CDN URL → 本地路径 `/products/{productId}-{index}.jpg`**
5. 验证：products.ts 中 0 个 CDN 引用

### 4.3 图片本地化脚本模板

```
public/products/{site-prefix}-0001-0.jpg  # 产品1的第1张图
public/products/{site-prefix}-0001-1.jpg  # 产品1的第2张图
public/products/{site-prefix}-0002-0.jpg  # 产品2的第1张图
```

脚本要求：
- 支持断点续传（已下载的跳过）
- 批量下载（8并发）
- 失败重试3次
- 下载后重写 products.ts
- 验证 0 CDN 引用

---

## 五、108条累计教训（13站）

### 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed（SITE-013用floating pill = fixed+spacer）
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. **产品图全部本地化 public/products/**（v8.0新增）
6. 政策页对标成熟 DTC 站 + 所有页末尾加地址
7. Checkout 必须含银行卡表单（持卡人+卡号+有效期+CVC）
8. 变体默认选 find(v=>v.available)，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证用 node http.get（不用 PowerShell）

### SITE-013 新增教训（Error 101-108）
| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 101 | next/font/google字体必须先验证存在 | General Sans不在Google Fonts | 选字体前验证 |
| 102 | 产品图片必须本地化 | CDN依赖导致加载慢/不可靠 | 下载到public/products/ |
| 103 | ProductCard图片不用opacity门控 | lazy+opacity:0导致图片不可见 | 用eager+skeleton z-index覆盖 |
| 104 | Shop分类切换用button+router.push | Link导致全页刷新 | button+AnimatePresence |
| 105 | 不写Shopify URL优化函数 | 字符串拼接出错(.jpgg) | 直接用原图或本地化 |
| 106 | PowerShell中不执行带正则的node -e | 反斜杠被shell吃掉 | 写.cjs文件 |
| 107 | 图片下载脚本支持断点续传 | 530张图下载超时 | 已下载跳过，可多次运行 |
| 108 | dev server启动15秒足够 | 之前等120-180秒浪费时间 | Start-Sleep 15后直接验证 |

---

## 六、建站前 Checklist v8.0（SITE-014+）

### 产品
- [ ] Shopify 店铺预验证（30+店铺，≥3个200）
- [ ] 多源抓取策略（Shopify + webfetch + Amazon）
- [ ] 每分类≥20产品（目标30，cap 30）
- [ ] 过滤售空产品（variants.every(!available)）
- [ ] 过滤国际布局变体（UK/DE/Nordic/FR/ND/ISO）
- [ ] 过滤非品类产品（黑名单 + 人工审核）
- [ ] 产品至少2张图片（优先过滤images<2）
- [ ] material从标题组合推断（不回退"Standard"）
- [ ] Specs按产品差异化（从标题分析生成）
- [ ] products.ts用JSON.stringify生成
- [ ] 单一脚本完成全部数据处理
- [ ] 描述>100字符，无字面换行符
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] **⭐ 产品图片全部本地化到 public/products/**（v8.0新增）
- [ ] **⭐ products.ts 中 0 个 CDN 引用**（v8.0新增）
- [ ] **⭐ next/font/google 字体选型前验证存在**（v8.0新增）

### 设计
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 浏览 htmlrev.com 选取2-3个参考模板
- [ ] 提取3-5个独特布局特征写入SITE-PLAN.md
- [ ] **⭐ ProductCard必须差异化**（至少1个独特视觉元素）
- [ ] **⭐ Header必须差异化**（至少1个独特元素）
- [ ] **⭐ CartDrawer必须差异化**（至少1个独特元素）（v8.0新增）
- [ ] **⭐ 首页section结构必须差异化**
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] 字体/颜色可复用已有（不强制新选，但优先新方向）
- [ ] 设计（布局/组件结构/交互）差异度 > 60%
- [ ] 产品展示禁止4列等分网格
- [ ] 对照反AI模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能
- [ ] Header含搜索功能（Search图标+展开输入框）
- [ ] Checkout含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用6个SVG React组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮
- [ ] **⭐ Shop分类切换用button+router.push+AnimatePresence**（v8.0新增）
- [ ] **⭐ ProductCard图片loading="eager"+skeleton**（v8.0新增）

### 政策页（9页，全部含物理地址）
- [ ] Terms ≥29条（JAMS+FAA+集体诉讼放弃）
- [ ] Privacy ≥19条（CCPA+CPRA+COPPA+CAN-SPAM+Do Not Sell）
- [ ] Shipping ≥11条（PO Box+APO/FPO+HI/AK+末尾地址）
- [ ] Returns ≥10条（7天窗口+换货+退货标签+高价值$500）
- [ ] Refund ≥10条
- [ ] Warranty 按行业标准
- [ ] Cookie Policy ≥8条
- [ ] Prop 65 页面
- [ ] Accessibility ≥7条+末尾地址
- [ ] Footer 有 Do Not Sell + Prop65 + Cookie + Accessibility 链接
- [ ] 所有政策页末尾统一加物理地址

### 技术约束
- [ ] Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- [ ] 字体用 next/font/google（**选型前验证Google Fonts可用**）
- [ ] Header 用 sticky 或 floating（fixed+spacer）
- [ ] CookieBanner necessary-only
- [ ] Checkout 禁止 demo/no payment 文本
- [ ] **产品图全部本地化 public/products/**（v8.0新增）
- [ ] 不编造评价/评分/创始故事
- [ ] reviewCount === reviews.length
- [ ] ProductCard h-full + flex-col + mt-auto
- [ ] 变体默认选 find(v=>v.available)
- [ ] 变体 material + size 分离
- [ ] 不用 output: 'export'
- [ ] 必须有 postcss.config.mjs
- [ ] 验证用 node http.get
- [ ] 产品含 SKU + Materials + Specs
- [ ] package.json 用 ^15.5.0
- [ ] **dev server 启动等15秒**（v8.0新增）
- [ ] **复杂node命令写.cjs文件，不用inline -e**（v8.0新增）

---

## 七、各站点交接文档索引

| 站点 | 交接文档路径 | 关键信息 |
|------|------------|---------|
| SITE-006 | sites/site-006-mens-jewelry/HANDOFF.md | 111产品，6分类，31路由 |
| SITE-007 | sites/site-007-personalized-gifts/HANDOFF.md | 172产品，6分类，23路由 |
| SITE-008 | sites/site-008-functional-beverages/HANDOFF.md | 180产品，6分类×30，27路由 |
| SITE-009 | sites/site-009-natural-body-care/HANDOFF.md | 125产品，6分类，33路由 |
| SITE-010 | sites/site-010-garden-seeds/HANDOFF.md | 169产品，6分类，25路由 |
| SITE-011 | sites/site-011-sleep-bedding/HANDOFF.md | 101产品，4分类，30路由 |
| SITE-012 | sites/site-012-gaming-peripherals/HANDOFF.md | 140产品，5分类，30路由，含搜索+银行卡支付 |
| SITE-013 | sites/site-013-yoga-fitness/HANDOFF.md | 119产品，5分类，27路由，图片本地化+设计差异化达标 |

---

## 八、布局轮换池状态（SITE-014可用）

| 维度 | 已用模式 | 剩余可用 |
|------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) / Full-width dynamic(012) / Parallax layered(013) | 分屏滚动 / 沉浸式3D / 视频背景 / 文字逐字动画 |
| Header | 固定顶部bar(001-012) / Floating Pill(013) | 侧边栏 / 底部固定 / 全屏菜单 |
| ProductCard | 图+标题+价格+quick-add(001-012) / Material Badge+Curved Price(013) | 圆形图片 / 倾斜卡片 / 重叠卡片 / 规格表嵌入 |
| CartDrawer | 居中弹窗(001-012) / Bottom Sheet(013) | 侧边滑入 / 全屏覆盖 |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) / Grid Collage(012) / Curved Card Stack(013) | 网格拼贴 / 悬浮标签云 / 杂志式混排 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) / Asymmetric(012) / Staggered Offset(013) | 大图+详情 / 轮播+缩略图 |
| 动画 | RevealOnScroll(全站) / staggered / parallax / Magnetic / liquid-morph / RGB pulse(012) / Breath Wave(013) | 全屏滚动 / 3D视差 / 故障艺术 |
| 签名元素 | Seed Catalog编号(010) / Night Sky(011) / Cyberpunk grid(012) / Breath Wave+Asana Numbers(013) | 每站需2个独有元素 |

---

## 九、效率趋势分析

| 站点 | 产品抓取 | 政策页 | 组件开发 | 质量门禁 | 总计 | 备注 |
|------|---------|--------|---------|---------|------|------|
| 006 | ~2h | ~3h | ~4h | ~1h | ~11h | 手工写政策 |
| 007 | ~1.5h | ~2h | ~2h | ~0.5h | ~7h | 政策模板化 |
| 008 | ~1.5h | ~1h | ~2h | ~0.5h | ~5h | 政策已成型 |
| 009 | ~3h | ~1h | ~3h | ~1.5h | ~8.5h | 429极严重 |
| 010 | ~1h | ~1h | ~3h | ~1h | ~6h | 预验证生效 |
| 011 | ~4h+ | ~1h | ~2h | ~2h | ~9h | 429+图片修复 |
| 012 | ~2h | ~1h(子agent) | ~3h | ~4h | ~10h | 售空/图片/材质反复修复 |
| 013 | ~2h | ~1h(子agent) | ~4h | ~2h | ~9h | 图片本地化+设计差异化+字体修复 |

**SITE-013效率分析：**
- 产品抓取效率良好（6个Shopify源，417个原始产品）
- 政策页效率最优（子agent并行生成，~1h）
- 组件开发耗时增加（4h）— 因为做了3个差异化组件（Floating Pill / Curved Price / Bottom Sheet）
- 质量门禁改善（2h）— 图片本地化解决了CDN问题，但字体错误+图片显示问题花了2轮修复
- **如果一开始就本地化图片 + 验证字体，可节省1.5h**

---

## 十、SITE-014+ 建站流程优化建议

### 10.1 标准化流程（v8.0）

```
1. SITE-PLAN.md（含htmlrev.com特征提取 + 差异化声明）
2. 脚手架创建（package.json/tsconfig/next.config/postcss/eslint）
3. 产品抓取脚本（fetch-products.cjs）
4. 产品处理脚本（fix-and-generate.cjs — 过滤/分类/变体/Specs/Materials）
5. ⭐ 图片下载脚本（download-images.cjs — 本地化到public/products/）
6. ⭐ 重写products.ts（CDN URL → 本地路径）
7. ⭐ 字体验证（确认Google Fonts可用后再写layout.tsx）
8. 设计系统（globals.css + config/site.ts）
9. 组件开发（Header差异化 + ProductCard差异化 + CartDrawer差异化）
10. 首页8区段（差异化section排列）
11. 页面开发（shop/product/cart/checkout/search/login/register/account）
12. 政策页（子agent并行生成9页）
13. 审计验证（audit.cjs + check-routes.cjs）
14. ⭐ 图片显示验证（浏览器检查首屏产品图可见）
```

### 10.2 关键改进点

1. **字体验证前置** — 在写layout.tsx之前确认字体在Google Fonts可用
2. **图片本地化作为标准步骤** — 不再依赖CDN
3. **ProductCard图片用eager+skeleton** — 不用opacity门控
4. **Shop分类切换用button** — 不用Link全页刷新
5. **复杂命令写.cjs文件** — 不用inline node -e
6. **dev server等15秒** — 不用120-180秒
7. **子agent生成政策页** — 并行节省1-2h
8. **差异化声明在SITE-PLAN.md** — 建站前就确定3个差异化组件

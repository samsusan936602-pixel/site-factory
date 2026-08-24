# Site Factory — 工厂级交接文档 v9.0

> 覆盖 Site-001 至 Site-014 全部建站经验、教训、流程优化。
> 用于在新对话中接续 Site-015+ 建站工作。
> 更新日期：2026-08-10

---

## 一、工厂总览

### 已完成站点（14站）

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
| SITE-014 | site-014-floral-tools | 花艺制作工具 | 3214 | READY_FOR_DEPLOY | 2026-08-10 |

---

## 二、SITE-014 建站复盘 — 问题与教训

### 2.1 SITE-014 设计差异化（v8.0目标达成）

SITE-014 是第二个真正实现 >60% 设计差异化的站点：

| 维度 | SITE-001~012 | SITE-013 | SITE-014 |
|------|-------------|----------|----------|
| Header | sticky top bar | Floating Pill Nav | **Side curtain nav**（左侧全高滑入面板） |
| ProductCard | 图+标题+价格+quick-add | Material Badge + Curved Price | **Tilted specimen card**（微旋转+SKU标本标签） |
| CartDrawer | 居中弹窗 | Bottom Sheet | **Right slide-in drawer**（420px spring） |
| Hero | 9种已用 | Parallax layered | **Split-screen scroll**（左文右图分屏） |
| 图片 | Shopify CDN | 本地化 | 本地化（648张） |
| 签名 | — | Breath Wave + Asana Numbers | **Botanical Specimen Numbers + Petal Veil Overlay** |

### 2.2 SITE-014 遇到的问题

| 问题 | 原因 | 影响 | 修复 |
|------|------|------|------|
| products.ts SWC解析报 "Expected unicode escape" | 手动拼接TS字符串，Unicode字符（花体引号、特殊符号）被错误转义 | dev server 500，全站不可用 | 用JSON.stringify(data, null, 2)重新生成products.ts |
| ProductCard图片不显示 | skeleton用z-10覆盖在图片z-[1]之上，图片加载后仍被遮盖 | 首页产品图不可见 | skeleton改为z-0，img改为z-10 |
| fix-and-generate.cjs编辑后产生重复代码块 | edit工具的oldString/newString不匹配导致旧代码残留 | 产品被push两次，计数错误 | 手动清理重复块 |
| 产品描述截断在500字符 | fix-and-generate.cjs用body.substring(0, 500)截断 | 描述不完整 | 用regenerate-products.cjs重新生成，用JSON.stringify安全输出完整描述 |
| dev server首次启动返回500 | products.ts的Unicode转义错误导致SWC编译失败 | 全站不可用 | 修复products.ts后重启 |
| dev server二次启动超时 | 180产品×12K行products.ts编译耗时增加，15秒不够 | 路由全部TIMEOUT | 等待30秒再验证 |
| fetch-products.cjs初次超时 | 12个Shopify源串行抓取，总时长>120s | 部分源未抓取 | 添加per-request 15s超时 + 断点续传 |
| 图片下载多次超时 | CDN连接不稳定（ECONNRESET/socket hang up） | 需多次运行 | 脚本支持断点续传，跑4次才完成 |
| PowerShell不支持bash花括号展开 | `mkdir -p dir/{a,b,c}`在PowerShell中报错 | 目录创建失败 | 用`New-Item -ItemType Directory -Path "a","b","c" -Force` |
| 低价商品从15个降到3个 | 首次未限制30/分类时有15个低价商品，限制后部分被挤出 | 低价商品不足 | 接受3个（≥3个达标），但后续应在分类排序时优先保留低价商品 |

### 2.3 新增教训（Error 109-112）

| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 109 | **products.ts必须用JSON.stringify生成** | 手动拼接字符串导致Unicode字符（花体引号""'、em-dash—）被错误转义，SWC报"Expected unicode escape" | 永远用`JSON.stringify(data, null, 2)`生成products.ts，不手动拼接TS字面量 |
| 110 | **ProductCard skeleton必须z-0，img必须z-10** | skeleton用z-10在img z-[1]之上，图片加载完成后仍被skeleton遮盖 | skeleton放z-0底层，img放z-10上层；图片加载后自然覆盖skeleton |
| 111 | **dev server等待时间应按products.ts大小调整** | 180产品×12K行products.ts需要更长的SWC编译时间，15秒不够 | ≤100产品等15s；100-200产品等30s；>200产品等45s |
| 112 | **Edit工具编辑大脚本时可能产生重复块** | oldString匹配不精确或newString包含旧代码导致残留 | 编辑后必须read验证；大型脚本优先整体重写而非局部编辑 |

---

## 三、14站设计系统总览（新站必须差异度>60%）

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
| 014 | Burgundy+Ivory+Gold | DM Serif Display + Work Sans | Split-screen scroll | Specimen Numbers + Petal Veil + Side Curtain Nav + Tilted Specimen Card |

### 已用字体（26种）
DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, Fraunces, **DM Serif Display**, **Work Sans**

### 已用配色（14种）
1. 暖绿+米白 / 2. 咖啡棕+奶油 / 3. 暖棕+米白 / 4. 科技灰+蓝 / 5. 橄榄绿+暖白 / 6. Slate+Terracotta / 7. Plum+Champagne / 8. Navy+Copper / 9. Dark Teal+Amber / 10. Forest+Gold+Linen / 11. Cream+Navy+Brass / 12. Charcoal+Electric Green / 13. Sage+Clay+Bone / 14. Burgundy+Ivory+Gold

### 推荐新方向（SITE-015+，可选不强制）
- 灰白+电光蓝 (Silver + Electric Blue)
- 暖灰+玫瑰金 (Warm Gray + Rose Gold)
- 砖红+沙石 (Brick + Sandstone)
- 午夜蓝+珊瑚 (Midnight Blue + Coral)
- 炭黑+薄荷绿 (Charcoal + Mint)
- 深紫+柠檬黄 (Deep Purple + Lemon Yellow)
- 森林绿+铜色 (Forest Green + Copper)
- 灰蓝+橙红 (Slate Blue + Burnt Orange)

---

## 四、v9.0 核心改进

### 4.1 products.ts 生成规则（v9.0 最重要的改进）

**永远用 `JSON.stringify(data, null, 2)` 生成 products.ts。禁止手动拼接TS字面量。**

原因：Shopify产品描述中包含Unicode字符（花体引号"'、em-dash—、版权符号©、度数符号°等），手动拼接字符串模板时这些字符会被SWC编译器错误解析，导致 "Expected unicode escape" 错误。

正确做法：
```javascript
const ts = `export const allProducts: Product[] = ${JSON.stringify(processed, null, 2)};`;
fs.writeFileSync('lib/data/products.ts', ts);
```

错误做法：
```javascript
// ❌ 手动拼接 — 会导致Unicode转义错误
let ts = 'export const allProducts: Product[] = [\n';
for (const p of products) {
  ts += `  { id: "${p.id}", description: "${p.description}" },\n`; // 危险！
}
```

### 4.2 ProductCard 图片显示规则（v9.0 确认）

```
skeleton: z-0（底层）
img:      z-10（上层，加载后自然覆盖skeleton）
```

- `loading="eager"`（首屏产品）
- `useEffect` 检查 `imgRef.current?.complete`（浏览器缓存命中）
- `onLoad` + `onError` 都触发 `setImgLoaded(true)`
- 禁止用 opacity:0 门控图片显示

### 4.3 dev server 等待时间（v9.0 修正）

| products.ts 行数 | 等待时间 |
|------------------|---------|
| < 5,000 行（≤80产品） | 15秒 |
| 5,000-10,000 行（80-150产品） | 20秒 |
| 10,000-15,000 行（150-200产品） | 30秒 |
| > 15,000 行（>200产品） | 45秒 |

### 4.4 图片本地化标准（v8.0延续）

**SITE-015+ 所有产品图片必须本地化到 `public/products/`**

流程：
1. 抓取 Shopify 产品数据 → `raw-products.json`
2. 处理/过滤/分类 → 生成 `products.ts`（用JSON.stringify，图片用CDN URL）
3. 运行 `download-images.cjs` 下载到 `public/products/`
4. 重新生成 `products.ts`（CDN URL → 本地路径 `/products/{prefix}-{id}-{idx}.jpg`）
5. 验证：products.ts 中 0 个 CDN 引用

---

## 五、112条累计教训（14站）

### 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed（或 floating/spacer）
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. **产品图全部本地化 public/products/**
6. 政策页对标成熟 DTC 站 + 所有页末尾加地址
7. Checkout 必须含银行卡表单（持卡人+卡号+有效期+CVC）
8. 变体默认选 find(v=>v.available)，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. **products.ts必须用JSON.stringify生成**

### SITE-014 新增教训（Error 109-112）
| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 109 | products.ts必须用JSON.stringify生成 | 手动拼接导致Unicode转义错误 | 用JSON.stringify(data, null, 2) |
| 110 | ProductCard skeleton z-0 + img z-10 | skeleton在img上方遮挡图片 | skeleton底层，img上层 |
| 111 | dev server等待时间按products.ts大小调整 | 180产品需更长编译时间 | ≤80产品15s，80-150产品20s，150-200产品30s |
| 112 | Edit工具编辑大脚本可能产生重复块 | oldString/newString匹配不精确 | 编辑后read验证；大脚本优先整体重写 |

### 全部教训索引（1-112）
- Error 1-12: SITE-003 通用错误（tsconfig路径/Reveal组件/npm install/output:export/use client/footer重复/fixed header/postcss/YAML）
- Error 13-22: SITE-003 完成修复（sticky header/375px overflow/favicon/单复数/review服务/next lint/npm audit/代理/footer支付图标/政策漂移/信息架构）
- Error 23-42: SITE-004 智能家居（variant可用性/CSS变量名/product 404/虚假评价/lint/checkout模拟/product数量/图片复用/variant默认/reviewCount/ESLint ignore/fixed header/CartDrawer CSS/CookieBanner CSS/Link嵌套button/Header搜索/store字段/退货政策一致性/品牌列表/workspace lockfile）
- Error 43-54: SITE-006 男士珠宝（图片不匹配/状态漂移/退货不一致/虚假评价/Unsplash占位/cookie过度声明/checkout模拟/政策太薄/fixed header/卡片高度不齐/Default Title/SVG占位）
- Error 101-108: SITE-013 瑜伽健身（字体验证/图片本地化/opacity门控/Shop切换/URL优化/PowerShell正则/图片下载超时/dev server等待）
- Error 109-112: SITE-014 花艺工具（JSON.stringify/skeleton z-index/dev server等待时间/Edit重复块）

---

## 六、建站前 Checklist v9.0（SITE-015+ 必须全部通过才动代码）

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
- [ ] **⭐ products.ts必须用JSON.stringify生成**（v9.0新增）
- [ ] 单一脚本完成全部数据处理
- [ ] 描述>100字符，无字面换行符
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] **⭐ 产品图片全部本地化到 public/products/**
- [ ] **⭐ products.ts 中 0 个 CDN 引用**
- [ ] **⭐ next/font/google 字体选型前验证存在**

### 设计
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 提取3-5个独特布局特征写入SITE-PLAN.md
- [ ] **⭐ ProductCard必须差异化**（至少1个独特视觉元素）
- [ ] **⭐ Header必须差异化**（至少1个独特元素）
- [ ] **⭐ CartDrawer必须差异化**（至少1个独特元素）
- [ ] **⭐ 首页section结构必须差异化**
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] 字体/颜色可复用已有（不强制新选，但优先新方向）
- [ ] 设计差异度 > 60%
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
- [ ] **⭐ Shop分类切换用button+router.push+AnimatePresence**
- [ ] **⭐ ProductCard图片loading="eager"+skeleton z-0+img z-10**（v9.0修正）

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
- [ ] 字体用 next/font/google（选型前验证Google Fonts可用）
- [ ] Header 用 sticky 或 floating（fixed+spacer）
- [ ] CookieBanner necessary-only
- [ ] Checkout 禁止 demo/no payment 文本
- [ ] **产品图全部本地化 public/products/**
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
- [ ] **dev server 等待时间按products.ts大小调整**（v9.0修正）
- [ ] **复杂node命令写.cjs文件，不用inline -e**
- [ ] **products.ts必须用JSON.stringify生成**（v9.0新增）
- [ ] **Edit工具编辑大脚本后必须read验证**（v9.0新增）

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
| SITE-014 | sites/site-014-floral-tools/HANDOFF.md | 180产品，6分类×30，33路由，JSON.stringify+Side curtain nav+Tilted specimen card |

---

## 八、布局轮换池状态（SITE-015可用）

| 维度 | 已用模式 | 剩余可用 |
|------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) / Full-width dynamic(012) / Parallax layered(013) / Split-screen scroll(014) | 沉浸式3D / 视频背景 / 文字逐字动画 |
| Header | 固定顶部bar(001-012) / Floating Pill(013) / Side curtain(014) | 底部固定 / 全屏菜单 |
| ProductCard | 图+标题+价格+quick-add(001-012) / Material Badge+Curved Price(013) / Tilted specimen+SKU(014) | 圆形图片 / 重叠卡片 / 规格表嵌入 |
| CartDrawer | 居中弹窗(001-012) / Bottom Sheet(013) / Right slide-in(014) | 全屏覆盖 |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) / Grid Collage(012) / Curved Card Stack(013) / Magazine spread(014) | 网格拼贴 / 悬浮标签云 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) / Asymmetric(012) / Staggered Offset(013) / Herbarium grid(014) | 大图+详情 / 轮播+缩略图 |
| 动画 | RevealOnScroll(全站) / staggered / parallax / Magnetic / liquid-morph / RGB pulse(012) / Breath Wave(013) / Split-screen parallax+Petal Veil(014) | 全屏滚动 / 3D视差 / 故障艺术 |
| 签名元素 | Seed Catalog编号(010) / Night Sky(011) / Cyberpunk grid(012) / Breath Wave+Asana Numbers(013) / Specimen Numbers+Petal Veil(014) | 每站需2个独有元素 |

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
| 014 | ~1.5h | ~1h(子agent) | ~3h | ~2.5h | ~8h | JSON.stringify修复+skeleton z-index修复+图片下载4次 |

**SITE-014效率分析：**
- 产品抓取效率良好（6个Shopify源，2447个原始产品，断点续传生效）
- 政策页效率最优（子agent并行生成，~1h）
- 组件开发较快（3h）— 差异化组件模式已成熟
- 质量门禁耗时（2.5h）— products.ts Unicode错误+skeleton z-index错误各花1轮修复
- 图片下载耗时增加 — CDN不稳定，跑了4次才完成（每次5分钟timeout）
- **如果一开始就用JSON.stringify + skeleton z-0/z-10，可节省1.5h**

### SITE-014 vs SITE-013 对比
| 维度 | SITE-013 | SITE-014 | 改善 |
|------|----------|----------|------|
| 产品数 | 119 | 180 | +51% |
| 图片数 | 530 | 648 | +22% |
| 路由数 | 27 | 33 | +22% |
| 分类数 | 5 | 6 | +20% |
| 图片下载次数 | 3次 | 4次 | CDN不稳定 |
| 修复轮次 | 2轮 | 2轮 | 持平 |
| 总耗时 | ~9h | ~8h | -11% |

---

## 十、SITE-015+ 建站流程优化建议

### 10.1 标准化流程（v9.0）

```
1. SITE-PLAN.md（含差异化声明 + 2个签名元素）
2. 脚手架创建（package.json/tsconfig/next.config/postcss/eslint）
3. 产品抓取脚本（fetch-products.cjs — 断点续传+per-request 15s超时）
4. 产品处理脚本（regenerate-products.cjs — ⭐必须用JSON.stringify生成products.ts）
5. ⭐ 图片下载脚本（download-images.cjs — 本地化到public/products/，断点续传）
6. ⭐ 重新生成products.ts（CDN URL → 本地路径，仍用JSON.stringify）
7. ⭐ 字体验证（确认Google Fonts可用后再写layout.tsx）
8. 设计系统（globals.css + config/site.ts）
9. 组件开发（Header差异化 + ProductCard差异化 + CartDrawer差异化）
   - ⭐ ProductCard: skeleton z-0 + img z-10 + loading="eager"
10. 首页8区段（差异化section排列）
11. 页面开发（shop/product/cart/checkout/search/login/register/account/about/contact/faq）
12. 政策页（子agent并行生成9页）
13. 审计验证（audit.cjs + check-routes.cjs）
14. ⭐ 图片显示验证（HTTP GET产品图片URL返回200）
15. ⭐ dev server等待时间按products.ts大小调整
```

### 10.2 关键改进点

1. **products.ts用JSON.stringify** — 不手动拼接TS字面量（v9.0最重要）
2. **ProductCard skeleton z-0 + img z-10** — 不用opacity门控
3. **dev server等待时间按products.ts大小调整** — 不盲目等15s
4. **Edit工具编辑大脚本后必须read验证** — 防止重复块残留
5. **图片本地化作为标准步骤** — 不再依赖CDN
6. **Shop分类切换用button** — 不用Link全页刷新
7. **复杂命令写.cjs文件** — 不用inline node -e
8. **子agent生成政策页** — 并行节省1-2h
9. **差异化声明在SITE-PLAN.md** — 建站前就确定3个差异化组件+2个签名元素
10. **fetch-products.cjs加per-request超时** — 单个源超时不影响其他源

### 10.3 SITE-014 反思总结

**做对了的：**
- 6个Shopify源多源抓取，2447个原始产品
- 断点续传脚本设计，fetch和download都支持多次运行
- 子agent并行生成9个政策页，效率最优
- Side curtain nav + Tilted specimen card + Right slide-in drawer 三项差异化
- Petal Veil + Specimen Numbers 两个签名视觉元素

**做错了的：**
- products.ts手动拼接TS字面量导致Unicode转义错误（Error 109）
- ProductCard skeleton z-index放反（Error 110）
- dev server等待15s不够（180产品需要30s）（Error 111）
- Edit工具编辑fix-and-generate.cjs产生重复块（Error 112）
- 图片下载需要跑4次（CDN不稳定，但脚本设计正确）

**v9.0 流程改进核心：**
> 从SITE-014的教训看，最大的效率损失来自"数据生成→编译→发现错误→修复→重编译"循环。
> v9.0的核心改进是将这个循环消灭在萌芽状态：
> 1. JSON.stringify确保数据文件零转义错误
> 2. skeleton z-0/img z-10确保图片首次就正确显示
> 3. 按products.ts大小调整等待时间确保首次启动就成功
> 4. Edit后read验证确保不会残留重复代码
> 这4条改进如果全部到位，预计可节省1.5-2h质量门禁时间。

# Site Factory — 工厂级交接文档 v6.0

> **历史档案。** 当前入口为 [FACTORY-HANDOFF.md](./FACTORY-HANDOFF.md)，当前版本为 [FACTORY-HANDOFF-v11.md](./FACTORY-HANDOFF-v11.md)。本文件的旧任务、规则和命令不作为当前执行要求。

> 本文档覆盖 Site-001 至 Site-011 全部建站经验、教训、流程优化。
> 用于在新对话中接续 Site-012+ 建站工作。
> 更新日期：2026-08-05

---

## 一、工厂总览

### 已完成站点（11站）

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

### 待建站点（1站）

| ID | 品类 | 端口 | 优先级 | 增长率 | 利润率 | 竞争 | 门槛 |
|----|------|------|--------|--------|--------|------|------|
| SITE-012 | 游戏外设 | 3212 | 12 | 657% YoY (controllers) | 50-65% | 高 | 中 |

### 技术栈

- **框架**: Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- **部署**: AWS Amplify（不部署直到用户提供凭证）
- **Shell**: PowerShell 7+（Windows）
- **端口**: 3200-3212（每站独占端口）

---

## 二、SITE-011 建站复盘 — 问题与教训

### 2.1 产品抓取（最大瓶颈，耗时4h+）

| 问题 | 原因 | 影响 | 解决方案 |
|------|------|------|---------|
| ynmhome.com 429限速 | Shopify反爬严格，IP被封 | 65个加权毯产品无法获取 | 等待冷却期后用webfetch获取JSON（绕过node https模块的限速） |
| Amazon/AliExpress抓取失败 | JS渲染页面，正则无法提取 | 0个产品从Amazon获取 | 需要Puppeteer无头浏览器或用webfetch+Task子agent提取 |
| 90+个Shopify店铺探测全429 | Shopify全平台加强反爬 | 仅puffy.com可用 | 预验证必须扩大店铺池，或换用非Shopify来源 |
| 分类严重不均 | puffy.com仅1个枕头、1个加权毯 | 6分类无法每类≥20 | 最终从6分类合并为4分类 |

**教训84: Shopify /products.json 端点反爬日益严重，必须建立多源抓取策略**
- 主源：Shopify /products.json（预验证3-5个店铺）
- 备源1：webfetch工具获取JSON（绕过node https限速，但4MB+会被截断，需子agent分段解析）
- 备源2：Amazon HTML抓取（需Puppeteer或webfetch+正则提取标题/价格，图片URL难提取）
- 备源3：手动从Amazon搜索页复制产品数据（webfetch能获取文本，但图片URL嵌在JS组件中）
- **预验证脚本必须在建站前完成，不可边建边找店铺**

### 2.2 产品图片匹配（反复修复3h+）

| 问题 | 原因 | 影响 | 解决方案 |
|------|------|------|---------|
| 变体拆分导致图片复用 | 多个变体产品共享父产品同一张图 | 审计失败 | 轮转分配：每个变体从父产品图片池中取不同图片 |
| 图片与产品不匹配 | fix-images.cjs全局去重时把图片随机分配给错误产品 | 用户看到枕头产品显示床垫图片 | 按产品来源（puffy/ynm）+ 关键词匹配分配图片 |
| 占位图混入 | redistribute.cjs给无图产品分配了placeholder.png | 107个产品用同一张占位图 | 抓取时过滤占位图文件名模式 |

**教训85: 变体拆分时必须轮转分配图片，不可共享或随机分配**
- 每个产品变体从父产品 images 数组中按序取下一张未使用图片
- 图片去重必须在产品级别而非全局级别
- 图片分配后必须运行验证脚本检查 URL 关键词与产品标题是否匹配

**教训86: 产品数据脚本链路太长，容易引入错误**
- SITE-011 创建了 10+ 个中间脚本（fetch → enrich → redistribute → fix-images → fix-match → fix-final → rebuild → merge → split → add-low-price）
- 每个脚本都修改 products.ts，导致数据状态不可追溯
- **应该用一个完整的 build-products.cjs 脚本一次性完成：抓取 → 分类 → 变体拆分 → 图片轮转分配 → 去重 → 充实 → 输出**

### 2.3 设计同质化（核心问题）

**11站设计相似度分析：**

| 维度 | 实际差异度 | 问题 |
|------|-----------|------|
| 配色 | 60%+ | ✅ 达标 |
| 字体 | 100% | ✅ 18种不重复 |
| Hero布局 | ~40% | ⚠️ 多站用类似的"大标题+副标题+CTA+图片"结构 |
| 分类展示 | ~35% | ⚠️ 多站用标签云或卡片网格 |
| 产品展示 | ~30% | ⚠️ 多站用列表+缩略图或4列网格 |
| 导航 | ~20% | ❌ 全站都是sticky top bar |
| 动画 | ~40% | ⚠️ 都是RevealOnScroll + hover效果 |
| Section结构 | ~25% | ❌ 8个section的排列顺序和内容类型高度相似 |
| **整体视觉差异** | **~35%** | **❌ 未达到60%目标** |

**教训87: 换色换字不等于换设计 — 必须在布局结构层面产生差异**

11站的8个section结构基本相同：
```
Hero → Trust Bar → Categories → Featured Products → Guides → Brand Story → Gallery → Newsletter
```

虽然每站用了不同的Hero布局名称（Minimal Editorial / Text-Driven / Grid Collage等），但实际视觉差异不大——都是"大标题+图片+CTA"的变体。

**根本原因：**
1. 组件模板复用——Header/Footer/ProductCard/CartDrawer 跨站几乎只改了CSS变量
2. 首页8区段结构固定——BUILD-STANDARDS要求8个section，但没要求每个section的视觉处理要不同
3. 没有浏览参考网站获取设计灵感——FACTORY-HANDOFF提到htmlrev.com但实际从未使用

**教训88: 必须在建站前浏览 htmlrev.com 等模板网站获取布局灵感**

htmlrev.com 提供了各种行业的高质量HTML模板，每个模板都有独特的视觉特征：
- 不对称网格布局（左大右小，上窄下宽）
- 杂志式排版（大图+小图混排，文字环绕图片）
- 滚动驱动叙事（section之间用动画过渡，不是简单堆叠）
- 独特的导航模式（侧边导航、底部固定、全屏菜单）
- 非传统的section处理（全宽图片section、视频背景、视差滚动）
- 独特的卡片设计（倾斜卡片、重叠卡片、3D效果）

**新规则：建站前必须浏览 htmlrev.com，选取2-3个参考模板，提取其独特的布局特征应用到新站。**

### 2.4 新增规则

**教训89: 每站必须包含1个 $3.99-$6.99 低价商品**
- 与产品品类相关
- 真实Shopify CDN图片
- 划线价（compareAtPrice > price）
- 目的：降低首次购买门槛，提高转化率

**教训90: 禁止社媒按钮**
- Footer/Header/产品页均无社媒图标或链接
- 不使用 Facebook/Twitter/Instagram/TikTok/Pinterest/LinkedIn/YouTube 图标
- 原因：社媒账号未运营，空链接降低可信度

---

## 三、SITE-001~011 设计系统总览（新站必须差异度>60%）

| 站点 | 色板 | 字体 | Hero布局 | 分类展示 | 产品展示 | 签名特征 |
|------|------|------|---------|---------|---------|---------|
| 001 | 暖绿+米白 | DM Sans + Instrument Serif | — | — | 4列网格 | — |
| 002 | 咖啡棕+奶油 | Playfair Display + Inter | — | — | 4列网格 | — |
| 003 | 暖棕+米白 | Space Grotesk + Inter | — | — | 4列网格 | — |
| 004 | 科技灰+蓝 | Geist + Geist Mono | 左右分栏 | — | 4列网格 | — |
| 005 | 橄榄绿+暖白 | Outfit + JetBrains Mono | — | — | 4列网格 | — |
| 006 | Slate+Terracotta | Sora + DM Sans | 全屏满铺编辑式 | 列表 | 4列网格 | — |
| 007 | Plum+Champagne | Cormorant Garamond + Figtree | Z轴堆叠+左渐变 | Bento | 4列网格 | — |
| 008 | Navy+Copper | Bricolage Grotesque + Hanken Grotesk | Diagonal Split | 横向滚动 | 4列网格 | — |
| 009 | Dark Teal+Amber | Newsreader + Manrope | Grid Collage | 大特征卡堆叠 | Masonry瀑布流 | — |
| 010 | Forest+Gold+Linen | Spectral + Plus Jakarta Sans | Minimal Editorial | Dropdown Accordion | Horizontal Carousel | Seed Catalog编号 |
| 011 | Cream+Navy+Brass | Lora + Mulish | Text-Driven | Tag Cloud | List+Thumbnail | Night Sky渐变条 |

### 已用字体（20种，禁止重复）
DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish

### 已用配色（11种，禁止重复）
1. 暖绿+米白 / 2. 咖啡棕+奶油 / 3. 暖棕+米白 / 4. 科技灰+蓝 / 5. 橄榄绿+暖白 / 6. Slate+Terracotta / 7. Plum+Champagne / 8. Navy+Copper / 9. Dark Teal+Amber / 10. Forest+Gold+Linen / 11. Cream+Navy+Brass

### 推荐新方向（SITE-012+）
- 炭黑+电光绿 (Charcoal #1A1A1A + Electric Green #00FF88) — 适合游戏品类
- 深酒红+米白 (Burgundy #5C1A1B + Ivory #FFFFF0)
- 鼠尾草+赤陶 (Sage #9CAF88 + Terracotta #C67B5C) — 注意与006差异度
- 灰白+电光蓝 (Silver #E8E8E8 + Electric Blue #0066FF)
- 暖灰+玫瑰金 (Warm Gray #8B8378 + Rose Gold #B76E79)
- 砖红+沙石 (Brick #8B4513 + Sandstone #D2B48C)

### 布局轮换池状态（SITE-012可用）

| 维度 | 已用模式 | 剩余可用 |
|------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) | 3种：全宽动态 / 分屏滚动 / 沉浸式3D |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) | 2种：网格拼贴 / 悬浮标签云 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) | 3种：非对称大小 / 大图+详情 / 轮播+缩略图 |
| 导航 | 固定顶部bar(全站) | 2种：侧边栏 / 底部固定 |
| 动画 | RevealOnScroll(全站) / staggered(007/008/009) / parallax(009) / Magnetic(010) / liquid-morph(011) | 2种：全屏滚动 / 3D视差 |

**⚠️ 注意：SITE-012 是游戏外设品类，建议使用"沉浸式3D"或"全宽动态"Hero，配合RGB/电光配色，与11站的"温和睡眠"风格形成最大反差。**

---

## 四、设计 Skill 库（10个包，必读）
- **web-designer-plugin**（.agents/skills/web-designer-plugin/SKILL.md）— 48个获奖模式，5种配色原型，10个反AI模式清单
- **frontend-super**（.agents/skills/frontend-super/SKILL.md）— 反AI-slop，CSS 2026，Motion/GSAP/Lenis，3D web，性能优先
- **frontend-design-skills**（.agents/skills/frontend-design-skills/）— 21个子技能
- 原有7个包：design-taste-frontend / high-end-visual-design / redesign-existing-projects / minimalist-ui / brutalist-ui / full-output-enforcement / image-to-code

## web-designer-plugin 反AI模式清单（建站后必须检查）
1. 禁止 blue-purple gradient 背景
2. 禁止 uniform card grids with identical spacing
3. 禁止 centered-everything heroes
4. 禁止 font-family: Inter on everything
5. 禁止 generic opacity: 0.8 hover effects
6. 禁止 box-shadow: 0 4px 6px on every card
7. 禁止 identical section treatments throughout
8. 禁止 border-radius: 12px on everything
9. 禁止 generic stock photos
10. 禁止 AI默认配色（warm beige + brass + espresso）

---

## 五、反思总结 — 11站建站质量与效率分析

### 5.1 效率趋势

| 站点 | 产品抓取 | 政策页 | 组件开发 | 质量门禁 | 总计 | 备注 |
|------|---------|--------|---------|---------|------|------|
| 006 | ~2h | ~3h | ~4h | ~1h | ~11h | 手工写政策 |
| 007 | ~1.5h | ~2h | ~2h | ~0.5h | ~7h | 政策模板化 |
| 008 | ~1.5h | ~1h | ~2h | ~0.5h | ~5h | 政策已成型 |
| 009 | ~3h (429严重) | ~1h | ~3h | ~1.5h | ~8.5h | 429极严重+变体修复 |
| 010 | ~1h (预验证) | ~1h | ~3h | ~1h | ~6h | 预验证生效+78项审计 |
| 011 | ~4h+ (429+Amazon失败) | ~1h | ~2h | ~2h | ~9h | ynmhome 429+图片匹配反复修复 |

### 5.2 SITE-011 教训分析

| 问题 | 原因 | 影响 | 解决方案 |
|------|------|------|---------|
| 产品抓取4h+ | ynmhome 429、Amazon/AliExpress JS渲染 | 严重拖延进度 | 预验证+webfetch备源+多源策略 |
| 图片匹配反复修复 | 变体拆分+全局去重导致图片错位 | 3h+修复时间 | 一个脚本完成全部数据处理 |
| 6分类→4分类 | puffy.com产品品类不均 | 浪费分类逻辑开发时间 | 抓取前分析产品品类分布，预判分类数 |
| 设计同质化 | 组件复用、未浏览参考网站 | 整体视觉差异仅35% | 建站前浏览htmlrev.com+提取布局特征 |
| 中间脚本过多 | 10+个脚本链路太长 | 数据状态不可追溯 | 一个build脚本完成全部 |

### 5.3 累计教训（11站共90条）

| # | 教训 | 出现次数 | 根因 | 解决方案 |
|---|------|---------|------|---------|
| 84 | Shopify反爬日益严重 | SITE-011 | ynmhome/tuftandneedle等全429 | 多源策略+webfetch备源 |
| 85 | 变体拆分图片必须轮转分配 | SITE-011 | 共享图片导致审计失败 | 按序轮转+产品级去重 |
| 86 | 产品数据脚本链路太长 | SITE-011 | 10+中间脚本 | 一个脚本完成全部 |
| 87 | 换色换字不等于换设计 | 全站 | 组件模板复用 | 布局结构层面产生差异 |
| 88 | 建站前必须浏览htmlrev.com | 全站 | 从未实际使用 | 强制步骤+提取布局特征 |
| 89 | 每站必须含$3.99-$6.99商品 | 新规则 | 降低购买门槛 | 建站时直接添加 |
| 90 | 禁止社媒按钮 | 新规则 | 空链接降低可信度 | Footer/Header无社媒图标 |

### 5.4 SITE-012+ 优化计划

1. **产品抓取预验证** — 建站前完成30+店铺探测，确认≥3个可用店铺
2. **多源抓取策略** — Shopify(主) + webfetch(备) + Amazon HTML(备)
3. **单一数据处理脚本** — 一个 build-products.cjs 完成抓取→分类→变体拆分→图片轮转→去重→充实→输出
4. **设计灵感采集** — 建站前浏览 htmlrev.com，选取2-3个参考模板，提取独特布局特征
5. **布局差异度强制检查** — 新站与已有11站的布局差异度必须>60%（不只是配色/字体）
6. **$3.99-$6.99商品** — 建站时直接添加，不可遗漏
7. **无社媒按钮** — Footer/Header/产品页均无社媒图标
8. **78项+审计标准化** — audit-full.cjs 适配新分类数
9. **政策页参数化模板** — 从SITE-010/011的成熟政策页提取参数化模板
10. **组件视觉差异化** — Header/Footer/ProductCard 在视觉层面产生差异（不只是CSS变量）

---

## 六、工厂架构

### Agent 系统（7个 Agent）

| Agent | 职责 | 输入 | 输出 |
|-------|------|------|------|
| 1. Factory Lead | 总调度，状态管理 | backlog.json | build-state.json |
| 2. Design Architect | 设计系统（配色/字体/布局） | 品类+品牌 | DESIGN_SYSTEM.md + color-tokens.css |
| 3. Product Sourcer | Shopify 产品抓取 | 分类定义 | products.ts |
| 4. Build Engineer | 编码实现 | 设计文档+产品数据 | 可运行的 Next.js 站点 |
| 5. Design Reviewer | 质量审查 | 站点代码 | review-report.json |
| 6. Deploy Preparer | 部署准备 | deploy-config.json | AWS Amplify |
| 7. Factory Watchdog | 状态文件监控+自动修复 | 全工厂状态文件 | watchdog.log + 告警 |

### 8 阶段状态机
```
PLANNING → DESIGN → SOURCING → BUILDING → SELF_REVIEW → DEPLOY_PREP → READY_FOR_DEPLOY → DONE
```

---

## 七、各站点交接文档索引

| 站点 | 交接文档路径 | 关键信息 |
|------|------------|---------|
| SITE-006 | sites/site-006-mens-jewelry/HANDOFF.md | 111产品，6分类，31路由 |
| SITE-007 | sites/site-007-personalized-gifts/HANDOFF.md | 172产品，6分类，23路由 |
| SITE-008 | sites/site-008-functional-beverages/HANDOFF.md | 180产品，6分类×30，27路由 |
| SITE-009 | sites/site-009-natural-body-care/HANDOFF.md | 125产品，6分类，33路由，scent+size变体分离 |
| SITE-010 | sites/site-010-garden-seeds/HANDOFF.md | 169产品，6分类，25路由，variety+size变体分离，78项审计全PASS |
| SITE-011 | sites/site-011-sleep-bedding/HANDOFF.md | 101产品，4分类×24-26，30路由，material+size变体分离，含$4.99低价商品，101项审计全PASS |

---

## 八、产品质量门禁（12项 + 变体审计 + 101项综合审计）

### 12项标准检查
1. 每分类≥20产品
2. 总数≥80
3. 无重复slug
4. 无图片复用
5. 无Unsplash
6. 全Shopify CDN
7. 无Default Title
8. 价格>0
9. 有图片
10. reviewCount === reviews.length
11. 全SKU
12. 全Materials

### 变体审计
- 全部产品变体必须有 material 和 size 字段
- 不允许混合在同一个 title 字段中
- 每个变体 available 状态必须明确
- 默认选中第一个 available 变体

### 101项综合审计（SITE-011标准）
- 产品质量（12项）+ 变体审计（3项）+ 描述质量（1项）
- 技术约束（7项）+ ProductCard（4项）+ 配置（2项）
- Header（2项）+ Footer（7项）
- 政策页（20项）+ 首页（1项）+ 游客结账（2项）
- 无编造评价（2项）+ 构建（1项）+ ESLint（2项）
- 页面完整性（1项）+ CSS（4项）+ 其他（7项）
- 低价商品（1项）+ 无社媒（1项）
- 字体不重复（1项）+ 反AI模式（2项）

---

## 九、建站前 Checklist（SITE-012+ 升级版 v6.0）

### 市场合规
- [ ] 目标市场：美国，仅美国境内发货
- [ ] 退货窗口：默认7天（config/site.ts 的 returnsWindowDays）
- [ ] Prop 65 检查（含化学品/食品接触品类必须有）
- [ ] CCPA / CAN-SPAM / COPPA 合规
- [ ] 仲裁条款（JAMS + FAA + 集体诉讼放弃）

### 产品
- [ ] **Shopify 店铺预验证**（先探测30+店铺可用性，确认≥3个200）
- [ ] **多源抓取策略**（Shopify主源 + webfetch备源 + Amazon HTML备源）
- [ ] 每分类≥20产品（目标30，cap 30防失衡）
- [ ] **分类函数加入品类互斥逻辑**
- [ ] **抓取时过滤占位图**（PhotoNotAvailable/placeholder/coming-soon）
- [ ] **单一脚本完成全部数据处理**（抓取→分类→变体拆分→图片轮转→去重→充实→输出）
- [ ] **变体拆分时图片轮转分配**（不可共享或随机）
- [ ] **描述长度>100字符**
- [ ] **必须包含1个 $3.99-$6.99 低价商品**（与产品相关，真实图片）
- [ ] 抓取速率：5s/请求 + 3次重试

### 设计（强制差异化 + 新Skill + htmlrev.com灵感）
- [ ] **加载 web-designer-plugin Skill** — 48个获奖模式
- [ ] **加载 frontend-super Skill** — 反AI-slop + CSS 2026
- [ ] **浏览 https://htmlrev.com/ 获取布局灵感** — 选取2-3个参考模板
- [ ] **提取参考模板的独特布局特征** — 写入SITE-PLAN.md
- [ ] 对比已有11站配色，差异度 > 60%
- [ ] 对比已有11站字体（20种已用），不重复
- [ ] 对比已有11站 Hero/分类/产品布局，差异度 > 50%
- [ ] **产品展示禁止4列等分网格** — 用轮播/瀑布流/非对称/列表
- [ ] Hero 从轮换池选取未使用的布局
- [ ] 每站必须有标志性设计特征
- [ ] **组件视觉差异化** — Header/Footer/ProductCard 在视觉层面产生差异
- [ ] **对照 web-designer-plugin 的10个反AI模式清单检查**
- [ ] **使用 cubic-bezier(0.32, 0.72, 0, 1) 替代 ease-in-out**

### 政策页（美国 DTC 标准，9页）
- [ ] Terms ≥29条（仲裁JAMS+FAA+集体诉讼放弃+责任上限+不可抗力+UGC+Severability+Waiver+Entire Agreement+Survival+Assignment）
- [ ] Privacy ≥19条（CCPA+CPRA+COPPA+CAN-SPAM+数据泄露+第三方处理器+DNT+Sale定义+PCI+**Do Not Sell独立条款**）
- [ ] Shipping ≥11条（PO Box+APO/FPO+HI/AK+关税+延迟免责+**末尾物理地址**）
- [ ] Returns ≥10条（7天窗口+换货+退货标签+高价值$500+保险+损坏品48h）
- [ ] Refund ≥10条（部分退款+换货差价+取消订单）
- [ ] Warranty 按行业标准
- [ ] Cookie Policy 独立页面（≥8条）
- [ ] Prop 65 页面
- [ ] Accessibility 页面（≥7条+**末尾物理地址**）
- [ ] Contact / FAQ / 品类特定指南页面
- [ ] Footer 有 Do Not Sell + Prop65 + Cookie Policy + Accessibility 链接
- [ ] Newsletter 订阅表单
- [ ] **所有政策页末尾统一加物理地址+联系方式**

### 技术约束
- [ ] Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- [ ] 字体用 next/font/google（不用 CDN link）
- [ ] Header 用 sticky（不用 fixed）
- [ ] CartDrawer 居中弹窗（不用右侧滑出）
- [ ] CookieBanner necessary-only
- [ ] **Checkout 禁止任何 demo/no payment 提示文本**
- [ ] **购物车和结账不需要登录** — 游客可完整流程
- [ ] 产品图全部 Shopify CDN（不用 Unsplash）
- [ ] 不编造评价/评分/创始故事
- [ ] reviewCount === reviews.length
- [ ] ProductCard h-full + flex-col + mt-auto
- [ ] 变体默认选 find(v=>v.available)
- [ ] **变体 material + size 分离**（结构化字段）
- [ ] 不用 output: 'export'；必须有 postcss.config.mjs
- [ ] 验证用 node http.get（不用 PowerShell Invoke-WebRequest）
- [ ] 产品含 SKU + Materials + Specs（enrich脚本）
- [ ] **支付图标用6个SVG React组件**（不用文字标签）
- [ ] **Header含User图标**（未登录→/login，已登录→/account）
- [ ] **登录/注册/账户页面完整**（auth store + 表单 + loading）
- [ ] **package.json 用 ^15.5.0 而非固定版本**
- [ ] **必须包含1个 $3.99-$6.99 商品**
- [ ] **无社媒按钮**（Footer/Header/产品页均无）

### dev server 启动
```powershell
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-012-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3212" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-012-xxx\nextjs"
Start-Sleep -Seconds 60
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3212,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
```

---

## 十、90条累计教训（11站）

### 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. 产品图全部 Shopify CDN + 去重 + 过滤占位图
6. 政策页对标成熟 DTC 站（仲裁JAMS+FAA/Prop65/CCPA/COPPA/CAN-SPAM）+ 所有页末尾加地址
7. Checkout 禁止任何 demo/no payment 文本
8. 变体默认选 find(v=>v.available)，替换 "Default Title"，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证 localhost 用 node http.get（不用 PowerShell，有代理问题）

### SITE-011 新增教训（Error 84-90）
| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 84 | Shopify反爬日益严重 | ynmhome/tuftandneedle全429 | 多源策略+webfetch备源 |
| 85 | 变体拆分图片必须轮转分配 | 共享图片导致审计失败 | 按序轮转+产品级去重 |
| 86 | 产品数据脚本链路太长 | 10+中间脚本 | 一个脚本完成全部 |
| 87 | 换色换字不等于换设计 | 组件模板复用 | 布局结构层面产生差异 |
| 88 | 建站前必须浏览htmlrev.com | 从未实际使用 | 强制步骤+提取布局特征 |
| 89 | 每站必须含$3.99-$6.99商品 | 降低购买门槛 | 建站时直接添加 |
| 90 | 禁止社媒按钮 | 空链接降低可信度 | Footer/Header无社媒图标 |

---

## 十一、布局轮换池（强制使用）

| 布局维度 | 已用模式 | SITE-012剩余可用 |
|---------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) | 3种：全宽动态 / 分屏滚动 / 沉浸式3D |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) | 2种：网格拼贴 / 悬浮标签云 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) | 3种：非对称大小 / 大图+详情 / 轮播+缩略图 |
| 导航 | 固定顶部bar(全站) | 2种：侧边栏 / 底部固定 |
| 动画 | RevealOnScroll(全站) / staggered(007/008/009) / parallax(009) / Magnetic(010) / liquid-morph(011) | 2种：全屏滚动 / 3D视差 |

---

## 十二、Codex 新对话提示词

```
你是 Site Factory 总工程师，接手 Site-012+ 建站工作。

## 工厂位置
D:\site-factory\

## 已完成
- 11站（SITE-001 至 SITE-011）全部 READY_FOR_DEPLOY
- 7 Agent 系统（含 Watchdog）
- 90条错误教训（ERROR-LOG.md）
- 8阶段建站标准（BUILD-STANDARDS.md）
- 10个设计 Skill 包（30个SKILL.md）— 含 web-designer-plugin(81⭐) + frontend-super + frontend-design-skills(21子技能)
- 101项综合审计标准（audit-full.cjs）

## 11站设计系统总览（新站必须差异度>60%）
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

已用字体（禁止重复，20种）：DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish

已用配色（禁止重复，11种）：暖绿+米白 / 咖啡棕+奶油 / 暖棕+米白 / 科技灰+蓝 / 橄榄绿+暖白 / Slate+Terracotta / Plum+Champagne / Navy+Copper / Dark Teal+Amber / Forest+Gold+Linen / Cream+Navy+Brass

推荐新方向：炭黑+电光绿 / 深酒红+米白 / 鼠尾草+赤陶 / 灰白+电光蓝 / 暖灰+玫瑰金 / 砖红+沙石

## 待建站点（1站）
| ID | 品类 | 端口 | 增长率 | 利润率 | 门槛 |
|----|------|------|--------|--------|------|
| SITE-012 | 游戏外设 | 3212 | 657% YoY | 50-65% | 中 |

## 下一个任务
从 backlog.json 选取 SITE-012（游戏外设）开始建站。端口：3212。

## 设计 Skill 库（10个包，必读）
- **web-designer-plugin**（.agents/skills/web-designer-plugin/SKILL.md）— 48个获奖模式，5种配色原型，10个反AI模式清单。Design Agent 必载。
- **frontend-super**（.agents/skills/frontend-super/SKILL.md）— 反AI-slop，CSS 2026，Motion/GSAP/Lenis，3D web，性能优先。Design Agent 必载。
- **frontend-design-skills**（.agents/skills/frontend-design-skills/）— 21个子技能。Design Agent 可选。
- 原有7个包：design-taste-frontend / high-end-visual-design / redesign-existing-projects / minimalist-ui / brutalist-ui / full-output-enforcement / image-to-code

## web-designer-plugin 反AI模式清单（建站后必须检查）
1. 禁止 blue-purple gradient 背景
2. 禁止 uniform card grids with identical spacing
3. 禁止 centered-everything heroes
4. 禁止 font-family: Inter on everything
5. 禁止 generic opacity: 0.8 hover effects
6. 禁止 box-shadow: 0 4px 6px on every card
7. 禁止 identical section treatments throughout
8. 禁止 border-radius: 12px on everything
9. 禁止 generic stock photos
10. 禁止 AI默认配色（warm beige + brass + espresso）

## 建站前必读文件
1. D:\site-factory\FACTORY-HANDOFF.md — 工厂交接文档（本文件）
2. D:\site-factory\BUILD-STANDARDS.md — 建站标准
3. D:\site-factory\AGENT-SYSTEM.md — Agent 架构与设计铁律
4. D:\site-factory\ERROR-LOG.md — 90条错误教训（必读，避免重犯）
5. D:\site-factory\sites\site-011-sleep-bedding\HANDOFF.md — 最新站交接文档（参考标杆）
6. D:\site-factory\factory\backlog.json — 待建队列
7. D:\site-factory\.agents\skills\web-designer-plugin\SKILL.md — 48个获奖设计模式
8. D:\site-factory\.agents\skills\frontend-super\SKILL.md — 反AI-slop + CSS 2026

## 建站前 Checklist（必须全部通过才动代码）

### 市场合规
- [ ] 目标市场：美国，仅美国境内发货
- [ ] 退货窗口：默认7天（用户可改）
- [ ] Prop 65 检查（含化学品/食品接触品类必须有）
- [ ] CCPA / CAN-SPAM / COPPA 合规
- [ ] 仲裁条款（JAMS + FAA + 集体诉讼放弃）

### 产品
- [ ] **Shopify 店铺预验证**（先探测30+店铺可用性，确认≥3个200）
- [ ] **多源抓取策略**（Shopify主源 + webfetch备源 + Amazon HTML备源）
- [ ] 每分类≥20产品（目标30，cap 30防失衡）
- [ ] **分类函数加入品类互斥逻辑**（避免分类错误）
- [ ] **抓取时过滤占位图**（PhotoNotAvailable/placeholder/coming-soon）
- [ ] **单一脚本完成全部数据处理**（抓取→分类→变体拆分→图片轮转→去重→充实→输出）
- [ ] **变体拆分时图片轮转分配**（不可共享或随机）
- [ ] **描述长度>100字符**（不足用产品标题+品类信息扩展）
- [ ] **必须包含1个 $3.99-$6.99 低价商品**（与产品相关，真实图片）
- [ ] 抓取速率：5s/请求 + 3次重试

### 设计（强制差异化 + 新Skill + htmlrev.com灵感）
- [ ] **加载 web-designer-plugin Skill** — 48个获奖模式
- [ ] **加载 frontend-super Skill** — 反AI-slop + CSS 2026
- [ ] **浏览 https://htmlrev.com/ 获取布局灵感** — 选取2-3个参考模板
- [ ] **提取参考模板的独特布局特征** — 写入SITE-PLAN.md
- [ ] 对比已有11站配色，差异度 > 60%
- [ ] 对比已有11站字体（20种已用），不重复
- [ ] 对比已有11站 Hero/分类/产品布局，差异度 > 50%
- [ ] **产品展示禁止4列等分网格** — 用轮播/瀑布流/非对称/列表
- [ ] Hero 从轮换池选取未使用的布局（剩余3种：全宽动态 / 分屏滚动 / 沉浸式3D）
- [ ] 每站必须有标志性设计特征
- [ ] **组件视觉差异化** — Header/Footer/ProductCard 在视觉层面产生差异
- [ ] **对照 web-designer-plugin 的10个反AI模式清单检查**
- [ ] **使用 cubic-bezier(0.32, 0.72, 0, 1) 替代 ease-in-out**

### 政策页（美国 DTC 标准，9页）
- [ ] Terms ≥29条（仲裁JAMS+FAA+集体诉讼放弃+责任上限+不可抗力+UGC+Severability+Waiver+Entire Agreement+Survival+Assignment）
- [ ] Privacy ≥19条（CCPA+CPRA+COPPA+CAN-SPAM+数据泄露+第三方处理器+DNT+Sale定义+PCI+**Do Not Sell独立条款**）
- [ ] Shipping ≥11条（PO Box+APO/FPO+HI/AK+关税+延迟免责+**末尾物理地址**）
- [ ] Returns ≥10条（7天窗口+换货+退货标签+高价值$500+保险+损坏品48h）
- [ ] Refund ≥10条（部分退款+换货差价+取消订单）
- [ ] Warranty 按行业标准
- [ ] Cookie Policy 独立页面（≥8条）
- [ ] Prop 65 页面
- [ ] Accessibility 页面（≥7条+**末尾物理地址**）
- [ ] Contact / FAQ / 品类特定指南页面
- [ ] Footer 有 Do Not Sell + Prop65 + Cookie Policy + Accessibility 链接
- [ ] Newsletter 订阅表单
- [ ] **所有政策页末尾统一加物理地址+联系方式**

### 技术约束
- [ ] Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- [ ] 字体用 next/font/google（不用 CDN link）
- [ ] Header 用 sticky（不用 fixed）
- [ ] CartDrawer 居中弹窗（不用右侧滑出）
- [ ] CookieBanner necessary-only
- [ ] **Checkout 禁止任何 demo/no payment 提示文本**
- [ ] **购物车和结账不需要登录** — 游客可完整流程
- [ ] 产品图全部 Shopify CDN（不用 Unsplash）
- [ ] 不编造评价/评分/创始故事
- [ ] reviewCount === reviews.length
- [ ] ProductCard h-full + flex-col + mt-auto
- [ ] 变体默认选 find(v=>v.available)
- [ ] **变体 material + size 分离**（结构化字段）
- [ ] 不用 output: 'export'；必须有 postcss.config.mjs
- [ ] 验证用 node http.get（不用 PowerShell Invoke-WebRequest）
- [ ] 产品含 SKU + Materials + Specs（enrich脚本）
- [ ] **支付图标用6个SVG React组件**（不用文字标签）
- [ ] **Header含User图标**（未登录→/login，已登录→/account）
- [ ] **登录/注册/账户页面完整**（auth store + 表单 + loading）
- [ ] **package.json 用 ^15.5.0 而非固定版本**
- [ ] **必须包含1个 $3.99-$6.99 商品**
- [ ] **无社媒按钮**（Footer/Header/产品页均无）

## dev server 启动（注意端口冲突！）
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-012-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3212" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-012-xxx\nextjs"
Start-Sleep -Seconds 60
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3212,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"

## 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. 产品图全部 Shopify CDN + 去重 + 过滤占位图
6. 政策页对标成熟 DTC 站（仲裁JAMS+FAA/Prop65/CCPA/COPPA/CAN-SPAM）+ 所有页末尾加地址
7. Checkout 禁止任何 demo/no payment 文本
8. 变体默认选 find(v=>v.available)，替换 "Default Title"，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证 localhost 用 node http.get（不用 PowerShell，有代理问题）

## SITE-011 新增教训（必须遵守）
- 教训84: Shopify反爬日益严重 — 多源策略+webfetch备源
- 教训85: 变体拆分图片必须轮转分配 — 按序轮转+产品级去重
- 教训86: 产品数据脚本链路太长 — 一个脚本完成全部
- 教训87: 换色换字不等于换设计 — 布局结构层面产生差异
- 教训88: 建站前必须浏览htmlrev.com — 强制步骤+提取布局特征
- 教训89: 每站必须含$3.99-$6.99商品 — 建站时直接添加
- 教训90: 禁止社媒按钮 — Footer/Header无社媒图标

## 布局轮换池（强制使用）
Hero（剩余可用）：全宽动态 / 分屏滚动 / 沉浸式3D
分类展示（剩余可用）：网格拼贴 / 悬浮标签云
产品展示（剩余可用）：非对称大小 / 大图+详情 / 轮播+缩略图
导航（剩余可用）：侧边栏 / 底部固定
动画（剩余可用）：全屏滚动 / 3D视差

## 效率优化建议（SITE-012+ 优先执行）
1. **加载新Skill** — web-designer-plugin + frontend-super + frontend-design-skills
2. **浏览 htmlrev.com 获取设计灵感** — 选取2-3个参考模板，提取独特布局特征
3. **Shopify 店铺预验证** — 先探测可用性再批量抓取
4. **多源抓取策略** — Shopify(主) + webfetch(备) + Amazon HTML(备)
5. **单一数据处理脚本** — 一个 build-products.cjs 完成全部
6. 政策页模板系统（参数化生成）
7. 设计布局轮换池（强制使用未用过的布局）
8. 共享组件库（Header/Footer/CartDrawer/ProductCard 提取到 shared/）
9. **101项审计标准化**（audit-full.cjs 作为标准质量门禁）
10. **变体结构化抓取**（直接解析material/size）
11. **支付图标SVG组件复用**
12. **对照反AI模式清单检查**
13. **必须包含$3.99-$6.99低价商品**
14. **无社媒按钮**

## Watchdog
node D:\site-factory\factory\watchdog\watchdog.mjs --status
node D:\site-factory\factory\watchdog\watchdog.mjs --fix
```

---

## 十三、SITE-012 建站建议

### 品类分析
- **游戏外设**：gaming mousepads, RGB lighting, controller accessories, headset stands, streaming microphones
- **增长率**：657% YoY (controllers)，12.5% CAGR through 2027
- **利润率**：50-65%
- **竞争**：高
- **门槛**：中

### 设计方向建议
- **配色**：炭黑+电光绿 (Charcoal #1A1A1A + Electric Green #00FF88) — 与11站的"温和睡眠"风格形成最大反差
- **字体**：选择有科技感/游戏感的字体组合（避免已用20种）
- **Hero**：沉浸式3D 或 全宽动态 — 适合展示RGB灯光效果
- **分类**：网格拼贴 — 展示不同外设品类
- **产品展示**：非对称大小 — 大图展示旗舰产品
- **签名特征**：RGB渐变光效 / 赛博朋克网格 / 故障艺术(glitch art)

### 产品抓取建议
- Shopify店铺：Razer, SteelSeries, Corsair, Logitech G, HyperX, Glorious, Drop, Keychron, Ducky, NZXT
- 预验证30+店铺，确认≥3个200
- 多源策略：Shopify + webfetch + Amazon HTML

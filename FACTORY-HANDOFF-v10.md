# Site Factory — 工厂级交接文档 v10.0（15站收官版）

> **历史版本。** SITE-001～016 现已由用户确认建设完成；当前入口为 [FACTORY-HANDOFF.md](./FACTORY-HANDOFF.md)，最新版本为 [v11](./FACTORY-HANDOFF-v11.md)。旧数量口径、推断材质、全图 eager、整体复制、固定工时和 READY_FOR_DEPLOY 解释已由 v11 复盘纠正。

> 覆盖 SITE-001 至 SITE-015 全部建站经验、教训、流程优化。
> 第一批 15 站已全部建设完毕（含全周期复盘反思）。
> 用于在新对话中接续 SITE-016+ 建站工作。
> 更新日期：2026-08-12

---

## 一、工厂总览

### 已完成站点（15站，全部 READY_FOR_DEPLOY）

| ID | 目录 | 品类 | 端口 | 产品 | 分类 | 图片 | 路由 | 完成日期 |
|----|------|------|------|------|------|------|------|---------|
| SITE-001 | site-001-health-supplements | 保健品 | 3200 | — | — | — | — | 2026-07-23 |
| SITE-002 | site-002-coffee-tea | 咖啡茶饮 | 3201 | — | — | — | — | 2026-07-19 |
| SITE-003 | site-003-home-organization | 家居收纳 | 3203 | — | — | — | — | 2026-07-23 |
| SITE-004 | site-004-smart-home | 智能家居 | 3204 | 120 | 6 | — | — | 2026-07-27 |
| SITE-005 | site-005-educational-toys | 教育玩具 | 3205 | — | — | — | — | 2026-07-23 |
| SITE-006 | site-006-mens-jewelry | 男士珠宝 | 3206 | 111 | 6 | — | 31 | 2026-07-29 |
| SITE-007 | site-007-personalized-gifts | 个性化礼品 | 3207 | 172 | 6 | — | 23 | 2026-07-30 |
| SITE-008 | site-008-functional-beverages | 功能性饮品 | 3208 | 180 | 6 | — | 27 | 2026-07-31 |
| SITE-009 | site-009-natural-body-care | 天然洗护 | 3209 | 125 | 6 | — | 33 | 2026-08-03 |
| SITE-010 | site-010-garden-seeds | 园艺种子 | 3210 | 169 | 6 | — | 25 | 2026-08-04 |
| SITE-011 | site-011-sleep-bedding | 睡眠 & 床品配件 | 3211 | 101 | 4 | — | 30 | 2026-08-05 |
| SITE-012 | site-012-gaming-peripherals | 游戏外设 | 3212 | 140 | 5 | — | 30 | 2026-08-06 |
| SITE-013 | site-013-yoga-fitness | 瑜伽健身配件 | 3213 | 119 | 5 | 530本地 | 27 | 2026-08-06 |
| SITE-014 | site-014-floral-tools | 花艺制作工具 | 3214 | 180 | 6 | 648本地 | 33 | 2026-08-10 |
| SITE-015 | site-015-sim-racing-accessories | 模拟赛车配件 | 3215 | 152 | 6 | 657本地 | 36 | 2026-08-12 |

**产能统计**：SITE-006~015 累计 1449 个真实产品（001-005 未计入）；SITE-013 起图片全部本地化，累计 1835 张（530+648+657）；累计 112 条错误教训；8 个审计/流程脚本沉淀；每站参考工时 ~11h（006）→ ~7h（015）。

---

## 二、15站全周期复盘 — 问题与教训反思

### 2.1 五大问题类别（按根因归类，跨站通用）

| 类别 | 典型问题 | Error 编号 | 根因 | 根治方案 |
|------|---------|-----------|------|---------|
| **1. 数据管道** | products.ts Unicode 转义错误 | 109 | 手动拼接 TS 字面量 | JSON.stringify 生成 |
| | 图片未本地化/CDN 不稳定 | 102, 105, 107 | 依赖远程 CDN | 强制本地化 + 断点续传 |
| | 图片跨产品复用 | 30 | 同图多产品 | 唯一主图门禁 |
| | 售空变体可购买 | 23, 31 | variants[0] 默认 | find(v=>v.available) |
| | Default Title / 国际变体 / 非品类混入 | 53, 29, 43 | 过滤不严 | 四重过滤标准 |
| **2. 组件/渲染** | skeleton 遮图 / opacity 门控 | 103, 110 | z-index 放反、lazy 加载 | z-0/z-10 + eager + complete 检查 |
| | fixed header 遮挡内容 | 9, 34, 51 | 脱离文档流无补偿 | 强制 sticky |
| | CSS 变量名不统一 | 24, 35, 36 | 新旧命名混用 | :root 规范名 + 别名 |
| | 卡片高度不齐 / 375px 溢出 / button 嵌 link | 52, 14, 37 | 布局结构错误 | flex-col + mt-auto + 兄弟元素 |
| **3. 数据可信度** | 编造评价/评分/创始故事 | 26, 46 | 填充占位内容 | 一律禁止，reviewCount===reviews.length |
| | Checkout 模拟完成 | 28, 49 | 演示流程过度 | 银行卡表单 + 禁止 demo 文本 |
| | Cookie 过度声明 / 退货窗口漂移 | 48, 40, 45, 21 | 多处硬编码 | necessary-only + config/site.ts 单源 |
| | Unsplash 占位图 | 47, 54 | 没图就用素材图 | 只允许真实产品图或设计化布局 |
| **4. 工具/环境（Windows 特有）** | PowerShell 不支持 bash 语法 | 106, mkdir 花括号 | shell 语义差异 | .cjs 文件 + New-Item 多路径 |
| | Edit 工具产生重复块 | 112 | 大脚本局部编辑 | 编辑后 read 验证，大文件整体重写 |
| | dev server 等待时间不足 | 108, 111 | 编译时间随数据量增长 | 按 products.ts 行数梯度等待 |
| | npm install 慢 / 代理误伤 localhost | 4, 7, env | 网络与代理配置 | 复制 node_modules + NO_PROXY |
| | workspace lockfile 警告 / next lint 交互 | 42, 18, 27 | 嵌套结构 + 弃用命令 | outputFileTracingRoot + ESLint CLI |
| **5. 流程/状态** | 状态文件漂移 | 44 | 计数口径错误 | Watchdog 自动修复 |
| | output:export 禁 API / tsconfig 路径错 | 5, 1 | 模板默认值错 | 校验后再动代码 |

### 2.2 全周期 8 大最高价值教训（按节省工时排序）

1. **products.ts 用 JSON.stringify(data, null, 2) 生成** — 消灭"数据→编译→报错→重编"循环，单次节省 ~1h（Error 109）
2. **图片本地化 + 断点续传脚本** — CDN 再不稳定也能跑完，且页面加载质量完全可控（Error 102/107）
3. **skeleton z-0 / img z-10 / loading="eager" / complete 检查** — 首屏图片一次到位，禁止 opacity 门控（Error 103/110）
4. **SITE-PLAN.md 前置声明差异化**（3 组件 + 2 签名元素）— 011 之前设计趋同，012-015 按此法全部达标 >60% 差异度
5. **政策页模板化 + 子 agent 并行生成** — 9 页从 ~3h 手工（003）压到 ~1h（014/015）
6. **汉字字体预验证 + 来源店预验证** — 字体不在 Google Fonts（Error 101）、Shopify 源抓取失败，都应在动代码前拦截
7. **复杂 node 命令一律写 .cjs 文件** — PowerShell 转义层吃掉正则/反斜杠，inline -e 只留无正则一行（Error 106）
8. **dev server 等待时间按 products.ts 大小梯度** — ≤80 产品 15s / 80-150 20s / 150-200 30s / >200 45s（Error 111）

### 2.3 SITE-015 复盘（收官站，v9 约束零回归）

**做对了的：**
- v9.0 四条改进全部从第一天执行：JSON.stringify 生成、skeleton z-0/z-10、25s 等待（152 产品档）、无 Edit 大脚本局部编辑
- 6 个 Shopify 源（Trak Racer / GTR Simulator / Simagic / Advanced Sim Racing / RigMetal），1374 原始产品 → 152 精选，四重过滤（售空/国际变体/本体类/分类黑名单）
- 657 张图全部本地化，0 CDN 引用、0 跨产品复用、0 缺失（download-missing.cjs 补跑兜底）
- 设计差异化第 3 站达标：全屏菜单 Header + 规格表嵌入 ProductCard + 全屏覆盖 CartDrawer + Typewriter Hero + Track Map Overlay + Telemetry Strip 双签名元素
- 审计最严一轮：产品审计 0 ISSUES/0 WARNINGS，格式审计 151/151，政策审计全过，路由 36/36 HTTP 200
- 价格锚点保留 6 个 $3.99-$6.99 低价商品；主动按目录过滤方向盘/VR/音响等本体大件

**做错了的 / 遗留问题：**
- cable-management 仅 18 产品（标准 20，低 10%）— 该品类可售品少，接受并记录
- 2 个审计误报（headphone hook 含 "steering wheel" 字样、ActivePedal face plate）— 审计需人工复核语境，不能纯关键词判死
- 图片下载仍多次重跑（CDN 连接不稳），脚本正确受影响小但耗时 — v10 建议 12 并发 + 指数退避
- 无新增 Error 编号（113 起为空）— 说明 v9 约束化已收敛历史问题

---

## 三、15站设计系统总览（新站必须差异度>60%）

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
| 015 | Carbon Black+Electric Blue | Orbitron + Barlow Condensed | Typewriter Hero | Track Map Overlay + Telemetry Strip + Full-screen Menu + Spec-table Card + Full-screen Drawer |

### 已用字体（28种）
DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, Fraunces, DM Serif Display, Work Sans, **Orbitron**, **Barlow Condensed**

### 已用配色（15种）
1. 暖绿+米白 / 2. 咖啡棕+奶油 / 3. 暖棕+米白 / 4. 科技灰+蓝 / 5. 橄榄绿+暖白 / 6. Slate+Terracotta / 7. Plum+Champagne / 8. Navy+Copper / 9. Dark Teal+Amber / 10. Forest+Gold+Linen / 11. Cream+Navy+Brass / 12. Charcoal+Electric Green / 13. Sage+Clay+Bone / 14. Burgundy+Ivory+Gold / 15. **Carbon Black+Electric Blue**

### 推荐新方向（SITE-016+，可选不强制）
- 暖灰+玫瑰金 (Warm Gray + Rose Gold)
- 砖红+沙石 (Brick + Sandstone)
- 午夜蓝+珊瑚 (Midnight Blue + Coral)
- 炭黑+薄荷绿 (Charcoal + Mint)
- 深紫+柠檬黄 (Deep Purple + Lemon Yellow)
- 森林绿+铜色 (Forest Green + Copper)
- 灰蓝+橙红 (Slate Blue + Burnt Orange)
- 象牙白+焦糖棕 (Ivory + Caramel)
- 雾灰+荧光黄 (Fog Gray + Acid Yellow)

---

## 四、v10.0 核心改进（SITE-016+ 效率优化）

### 4.1 新增（v10.0）

1. **脚手架从复制开始，不从零写** — 以 SITE-015 为母板复制 package.json / tsconfig.json / next.config.ts / postcss.config.mjs / eslint.config.mjs / next-env.d.ts / 目录结构，再替换品牌。避免 001-004 反复出现的 tsconfig/output:export/postcss/ESLint 模板错误，脚手架耗时 0.5h → 5min
2. **管道脚本模板化复用** — fetch-products.cjs / regenerate-products.cjs / download-images.cjs / download-missing.cjs / audit-deep.cjs / audit-policies.cjs / audit-format.cjs / check-routes.cjs 8 件套复制到新站，只改：品类关键词、源店铺列表、分类定义、路径。不重写脚本逻辑
3. **图片下载强化** — 并发 8 → 12，增加指数退避重试（3 次），断点续传保持，预计 1-2 轮跑完（015 跑了 4 轮）
4. **审计顺序固定** — 产品审计 → 格式审计 → 政策审计 → 路由审计 → 图片 HTTP 验证，任何一项失败先修再进下一步；审计输出人工复核语境（防 015 式误报）
5. **时间预算可预期** — 每站参考分配：产品抓取 1.5h / 图片下载 1h（后台并行）/ 政策页 1h（子 agent）/ 组件+页面 2.5h / SITE-PLAN 0.5h / 审计修复 1h ≈ 7h（SITE-016+ 目标 6h）

### 4.2 延续（v8.0/v9.0 已验证，必须保持）

6. **products.ts 必须用 JSON.stringify(data, null, 2) 生成** — 禁止手动拼接 TS 字面量
7. **ProductCard：skeleton z-0 + img z-10 + loading="eager" + complete 检查** — 禁止 opacity 门控
8. **dev server 等待按 products.ts 大小梯度** — ≤80 产品 15s / 80-150 20s / 150-200 30s / >200 45s
9. **Edit 工具编辑大脚本后必须 read 验证** — 大型脚本（100+ 行）优先整体重写
10. **图片全部本地化 public/products/，0 CDN 引用**
11. **字体选型前验证 Google Fonts 存在**
12. **Shop 分类切换用 button + router.push + AnimatePresence**
13. **复杂 node 命令写 .cjs 文件，不用 inline -e**
14. **Header/ProductCard/CartDrawer 各至少 1 个差异化元素 + 每站 2 个签名元素，写进 SITE-PLAN.md**

---

## 五、建站前 Checklist v10.0（SITE-016+ 必须全部通过才动代码）

### 产品
- [ ] Shopify 店铺预验证（30+ 店铺，≥3 个 200）
- [ ] 多源抓取策略（Shopify + webfetch + 独立站），per-request 15s 超时 + 断点续传
- [ ] 每分类 ≥20 产品（目标 30，cap 30）
- [ ] 过滤售空产品（variants.every(!available)）
- [ ] 过滤国际布局变体（UK/DE/Nordic/FR/ND/ISO）
- [ ] 过滤非品类产品（黑名单 + 人工审核，含本体/大件类目剔除）
- [ ] 产品至少 2 张图片（优先过滤 images<2）
- [ ] material 从标题组合推断（不回退 "Standard"）
- [ ] Specs 按产品差异化（从标题分析生成）
- [ ] 描述 >100 字符，无字面换行符
- [ ] 标题 HTML 实体解码（&#034; → "），清除 ®™© 品牌符号
- [ ] 含 $3.99-$6.99 低价商品（真实产品+真实图片）
- [ ] **⭐⭐ products.ts 必须用 JSON.stringify 生成**
- [ ] **⭐ 产品图片全部本地化到 public/products/（12并发+重试+断点）**
- [ ] **⭐ products.ts 中 0 个 CDN 引用**
- [ ] **⭐ 图片无跨产品复用（唯一主图）**
- [ ] **⭐ next/font/google 字体选型前验证存在**

### 设计
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 对照 15 站设计总览 + 轮换池，确认颜色/字体/Hero/卡片不撞车
- [ ] 提取 3-5 个独特布局特征写入 SITE-PLAN.md
- [ ] **⭐ ProductCard 必须差异化**（至少 1 个独特视觉元素）
- [ ] **⭐ Header 必须差异化**（至少 1 个独特元素）
- [ ] **⭐ CartDrawer 必须差异化**（至少 1 个独特元素）
- [ ] **⭐ 首页 section 结构必须差异化**
- [ ] **⭐ 每站必须有 2 个独有视觉元素**
- [ ] 设计差异度 > 60%（布局/组件结构/交互）
- [ ] 产品展示禁止 4 列等分网格
- [ ] 对照反 AI 模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能
- [ ] Header 含搜索功能（Search 图标+展开输入框）
- [ ] Checkout 含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header 含 User 图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用 6 个 SVG React 组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮 / CookieBanner necessary-only
- [ ] **⭐ Shop 分类切换用 button+router.push+AnimatePresence**
- [ ] **⭐⭐ ProductCard 图片 loading="eager" + skeleton z-0 + img z-10**

### 政策页（9 页，全部含物理地址）
- [ ] Terms ≥29 条（JAMS+FAA+集体诉讼放弃）
- [ ] Privacy ≥19 条（CCPA+CPRA+COPPA+CAN-SPAM+Do Not Sell）
- [ ] Shipping ≥11 条（PO Box+APO/FPO+HI/AK+末尾地址）
- [ ] Returns ≥10 条（7 天窗口+换货+退货标签+高价值 $500）
- [ ] Refund ≥10 条
- [ ] Warranty 按行业标准
- [ ] Cookie Policy ≥8 条
- [ ] Prop 65 页面
- [ ] Accessibility ≥7 条+末尾地址
- [ ] Footer 有 Do Not Sell + Prop65 + Cookie + Accessibility 链接
- [ ] 由子 agent 并行生成，全部交叉引用

### 技术约束
- [ ] **⭐ 脚手架从 SITE-015 母板复制**（不从头写）
- [ ] **⭐ 8 件套管道/审计脚本复制模板，只改参数**
- [ ] Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- [ ] 字体用 next/font/google（选型前验证）
- [ ] Header 用 sticky 或 floating（fixed+spacer）
- [ ] Checkout 禁止 demo/no payment 文本
- [ ] 不编造评价/评分/创始故事；reviewCount === reviews.length
- [ ] ProductCard h-full + flex-col + mt-auto
- [ ] 变体默认选 find(v=>v.available)；变体 material + size 分离
- [ ] 不用 output: 'export'；必须有 postcss.config.mjs
- [ ] 产品含 SKU + Materials + Specs；无 "Default Title"
- [ ] package.json 用 ^15.5.0
- [ ] **⭐⭐ dev server 等待时间按 products.ts 大小调整**
- [ ] **⭐ 复杂 node 命令写 .cjs 文件，不用 inline -e**
- [ ] **⭐⭐ products.ts 必须用 JSON.stringify 生成**
- [ ] **⭐⭐ Edit 工具编辑大脚本后必须 read 验证**

---

## 六、各站点交接文档索引

| 站点 | 交接文档路径 | 关键信息 |
|------|------------|---------|
| SITE-006 | sites/site-006-mens-jewelry/HANDOFF.md | 111 产品，6 分类，31 路由 |
| SITE-007 | sites/site-007-personalized-gifts/HANDOFF.md | 172 产品，6 分类，23 路由 |
| SITE-008 | sites/site-008-functional-beverages/HANDOFF.md | 180 产品，6 分类×30，27 路由 |
| SITE-009 | sites/site-009-natural-body-care/HANDOFF.md | 125 产品，6 分类，33 路由 |
| SITE-010 | sites/site-010-garden-seeds/HANDOFF.md | 169 产品，6 分类，25 路由 |
| SITE-011 | sites/site-011-sleep-bedding/HANDOFF.md | 101 产品，4 分类，30 路由 |
| SITE-012 | sites/site-012-gaming-peripherals/HANDOFF.md | 140 产品，5 分类，30 路由，含搜索+银行卡支付 |
| SITE-013 | sites/site-013-yoga-fitness/HANDOFF.md | 119 产品，5 分类，27 路由，图片本地化+设计差异化达标 |
| SITE-014 | sites/site-014-floral-tools/HANDOFF.md | 180 产品，6 分类×30，33 路由，JSON.stringify+Side curtain nav+Tilted specimen card |
| SITE-015 | sites/site-015-sim-racing-accessories/nextjs/HANDOFF.md | 152 产品，6 分类，36 路由，657 图本地化，0 ISSUES/0 WARNINGS，151/151 格式审计 |

---

## 七、布局轮换池状态（SITE-016 可用）

| 维度 | 已用模式 | 剩余可用 |
|------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) / Full-width dynamic(012) / Parallax layered(013) / Split-screen scroll(014) / Typewriter(015) | 沉浸式 3D / 视频背景 |
| Header | 固定顶部bar(001-012) / Floating Pill(013) / Side curtain(014) / **全屏菜单(015)** | 底部固定（其余方向需创新） |
| ProductCard | 图+标题+价格+quick-add(001-012) / Material Badge+Curved Price(013) / Tilted specimen+SKU(014) / **规格表嵌入+SKU badge(015)** | 圆形图片 / 重叠卡片 |
| CartDrawer | 居中弹窗(001-012) / Bottom Sheet(013) / Right slide-in(014) / **全屏覆盖(015)** | ⚠️ 轮换池已满，需创新方向（双栏抽屉/顶部条/底部抽屉） |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) / Grid Collage(012) / Curved Card Stack(013) / Magazine spread(014) / Telemetry Grid(015) | 网格拼贴 / 悬浮标签云 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) / Asymmetric(012) / Staggered Offset(013) / Herbarium grid(014) / Pit Lane Grid(015) | 大图+详情 / 轮播+缩略图 |
| 动画 | RevealOnScroll(全站) / staggered / parallax / Magnetic / liquid-morph / RGB pulse(012) / Breath Wave(013) / Split-screen parallax+Petal Veil(014) / Typewriter+glow(015) | 全屏滚动 / 3D视差 / 故障艺术 |
| 签名元素 | 010-015 每站 2 个 | 每站仍需 2 个独有元素 |

**⚠️ 注意**：CartDrawer 轮换池耗尽、Hero 剩余 2 个方向。SITE-016+ 需在设计阶段主动探索新方向（如 drawer 转 顶部下拉带、Hero 用 CSS scroll-driven 等），并在 SITE-PLAN.md 中提前声明避免复用。

---

## 八、效率趋势分析

| 站点 | 产品抓取 | 政策页 | 组件开发 | 质量门禁 | 总计 | 备注 |
|------|---------|--------|---------|---------|------|------|
| 006 | ~2h | ~3h | ~4h | ~1h | ~11h | 手工写政策 |
| 007 | ~1.5h | ~2h | ~2h | ~0.5h | ~7h | 政策模板化 |
| 008 | ~1.5h | ~1h | ~2h | ~0.5h | ~5h | 政策已成型 |
| 009 | ~3h | ~1h | ~3h | ~1.5h | ~8.5h | 429 极严重 |
| 010 | ~1h | ~1h | ~3h | ~1h | ~6h | 预验证生效 |
| 011 | ~4h+ | ~1h | ~2h | ~2h | ~9h | 429+图片修复 |
| 012 | ~2h | ~1h(子agent) | ~3h | ~4h | ~10h | 售空/图片/材质反复修复 |
| 013 | ~2h | ~1h(子agent) | ~4h | ~2h | ~9h | 图片本地化+设计差异化+字体修复 |
| 014 | ~1.5h | ~1h(子agent) | ~3h | ~2.5h | ~8h | JSON.stringify+skeleton 各修 1 轮 |
| 015 | ~1.5h | ~1h(子agent) | ~2.5h | ~2h | ~7h | v9 约束零回归，152 产品 0 ISSUES |

**趋势结论：**
- 单站工时 11h → 7h（-36%），主要来自：政策页并行化（3h→1h）、管道脚本成熟（抓取/图片本地化不再反复修）、v9 约束消灭编译/显示类返工
- 质量门禁从 004 的 4h 降到 015 的 2h — 教训前置到 Checklist 后，返工转为前置检查
- 剩余主要耗时：图片下载重跑（CDN 不稳）与组件差异化设计。v10 用 12 并发+重试、母板复制对此针对性优化，目标 SITE-016+ 压到 ~6h

---

## 九、SITE-016+ 建站流程优化建议（v10.0）

### 9.1 标准化流程（v10.0）

```
0. 脚手架复制：从 SITE-015 母板复制 config 文件 + 目录结构，替换品牌名（5min）
1. SITE-PLAN.md（差异化声明：3 组件 + 2 签名元素 + 色板/字体选型 + 轮换池查重）
2. 管道脚本复制（fetch-products.cjs — 改品类关键词/源列表/分类定义）
3. 产品处理脚本复制（regenerate-products.cjs — ⭐JSON.stringify 生成 products.ts）
4. 图片下载（download-images.cjs — 12 并发 + 指数退避重试 + 断点续传，后台并行跑）
5. 重新生成 products.ts（CDN URL → 本地路径，仍用 JSON.stringify）
6. 字体选型验证（Google Fonts 确认后再写 layout.tsx）
7. 设计系统（globals.css + config/site.ts 品牌 token 替换）
8. 组件开发（Header/ProductCard/CartDrawer 差异化，按 SITE-PLAN.md 声明）
   - ProductCard 铁律：skeleton z-0 + img z-10 + loading="eager" + complete 检查
9. 首页 8 区段（差异化 section 排列）
10. 页面清单复制（shop/product/cart/checkout/search/login/register/account/about/contact/faq）
11. 政策页（子 agent 并行生成 9 页）
12. 审计五件套顺序执行（audit-deep → audit-format → audit-policies → check-routes → 图片 HTTP 验证），失败先修再进下一步
13. 人工复核审计输出语境（防 015 式关键词误报）
14. dev server 启动等待按 products.ts 大小梯度
15. 写 HANDOFF.md（含快速启动命令/路由清单/产品统计/设计系统/审计结果/待办项）
```

### 9.2 对 15 站实践的核心反思（一句话版）

> 前 10 站大部分时间浪费在"写了→错了→修了"的循环上；后 5 站流程化后，错误被 Checklist 前置拦截。
> v10.0 的关键是把"纠错"系统彻底替换为"防错"系统：脚手架复制 + 脚本模板化 + 约束前置，
> 让每个新站只承担品类差异化设计成本（产品口径 + 视觉创意），不重复承担基建试错成本。

---

## 十、遗留待办（跨站）

- 真实支付（Stripe）、真实认证、真实评价数据 — 全部站点仍是演示态，部署前需接入
- AWS Amplify 部署 — 等用户提供 deploy-config.json（公司信息/AWS 凭证/域名/支付密钥）
- SITE-011 仅 4 分类、SITE-015 cable-management 18 产品 — 低于标准，可后续补品类
- SITE-001~012 图片仍为 CDN 引用（013 起才本地化）— 如需统一性能标准可批量迁移
- 布局轮换池 CartDrawer 已满 — 需要设计新方向补充池

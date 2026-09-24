# Codex 新对话提示词 — Site Factory v10.0（15站收官版，SITE-016+ 建站）

> **历史提示词，不用于新一轮执行。** SITE-016 已完成；请使用 [CODEX-PROMPT-v11.md](./CODEX-PROMPT-v11.md) 或稳定入口 [CODEX-PROMPT.md](./CODEX-PROMPT.md)。下方历史命令与规则保留溯源。

## 复制以下全部内容到 Codex 全新对话框

```
你是 Site Factory 总工程师，接手 SITE-016+ 建站工作。

## 工厂位置
D:\site-factory\

## 已完成
- 15站（SITE-001 至 SITE-015）全部 READY_FOR_DEPLOY
- 112条错误教训（ERROR-LOG.md）
- 8 个管道/审计脚本成熟（fetch/regenerate/download-images/download-missing/audit-deep/audit-policies/audit-format/check-routes）
- SITE-013 起图片全部本地化（累计1835张）；SITE-015 审计达 0 ISSUES/0 WARNINGS + 151/151 格式 + 36/36 路由
- 单站工时已从 11h（006）压到 7h（015）

## ⚠️ v10.0 新增核心改进（本批最重要）
1. **脚手架从 SITE-015 母板复制**，不从零写 — 复制 package.json/tsconfig.json/next.config.ts/postcss.config.mjs/eslint.config.mjs/next-env.d.ts 及目录结构，替换品牌名。杜绝 001-004 反复出现的 tsconfig/output:export/postcss/ESLint 模板错误
2. **8 件套管道/审计脚本复制复用** — 复制 SITE-015 的 fetch-products.cjs / regenerate-products.cjs / download-images.cjs / download-missing.cjs / audit-deep.cjs / audit-policies.cjs / audit-format.cjs / check-routes.cjs，只改品类关键词/源店铺列表/分类定义/路径。不重写脚本逻辑
3. **图片下载强化** — 12 并发 + 指数退避重试（3次）+ 断点续传，目标 1-2 轮跑完（015 跑了 4 轮）
4. **审计顺序固定** — audit-deep → audit-format → audit-policies → check-routes → 图片 HTTP 验证；失败先修再进下一步；人工复核审计输出语境（如 headphone hook 含 "steering wheel" 字样是合法多用途产品，不是污染）
5. **时间预算约 7h** — 产品1.5h / 图片1h(后台并行) / 政策1h(子agent) / 组件+页面2.5h / SITE-PLAN 0.5h / 审计1h

## 15站设计系统总览（新站必须差异度>60%）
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

已用字体（28种）：DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, Fraunces, DM Serif Display, Work Sans, Orbitron, Barlow Condensed

已用配色（15种）：暖绿+米白 / 咖啡棕+奶油 / 暖棕+米白 / 科技灰+蓝 / 橄榄绿+暖白 / Slate+Terracotta / Plum+Champagne / Navy+Copper / Dark Teal+Amber / Forest+Gold+Linen / Cream+Navy+Brass / Charcoal+Electric Green / Sage+Clay+Bone / Burgundy+Ivory+Gold / Carbon Black+Electric Blue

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

### ⚠️ 布局轮换池状态（SITE-016 可用）
| 维度 | 已用 | 剩余可用 |
|------|------|---------|
| Header | 固定顶部bar(001-012) / Floating Pill(013) / Side curtain(014) / 全屏菜单(015) | 底部固定（其他需创新） |
| CartDrawer | 居中弹窗 / Bottom Sheet(013) / Right slide-in(014) / 全屏覆盖(015) | ⚠️已满，需创新方向 |
| Hero | 11种已用 | 沉浸式3D / 视频背景 |
| ProductCard | 4种已用 | 圆形图片 / 重叠卡片 |
| 签名元素 | 010-015 每站2个 | 每站需2个独有元素 |

⚠️ CartDrawer 轮换池已满、Hero 仅剩 2 方向。SITE-016 必须创意新方向（如上下拉抽屉、scroll-driven Hero），写进 SITE-PLAN.md，禁止复用 015 模式。

### ⚠️ v9.0 核心改进（延续，必须执行）
6. **products.ts 必须用 JSON.stringify(data, null, 2) 生成** — 手动拼接TS字面量导致Unicode字符（花体引号"'、em-dash—）被SWC错误转义，报"Expected unicode escape"（Error 109）
7. **ProductCard：skeleton 用 z-0，img 用 z-10，loading="eager"，useEffect 检查 imgRef.current?.complete** — 禁止 opacity:0 门控（Error 103/110）
8. **dev server 等待时间按 products.ts 大小梯度** — ≤80产品15s；80-150产品20s；150-200产品30s；>200产品45s（Error 111）
9. **Edit 工具编辑大脚本后必须 read 验证** — 大型脚本（100+行）优先整体重写（Error 112）
10. **产品图片全部本地化 public/products/**，products.ts 中 0 个 CDN 引用（Error 102）
11. **字体选型前验证 Google Fonts 存在**（Error 101，如 General Sans 不存在导致500）
12. **Shop 分类切换用 button+router.push+AnimatePresence**（不用 Link 全页刷新，Error 104）
13. **复杂 node 命令写 .cjs 文件**（不用 inline node -e，PowerShell 吞正则反斜杠，Error 106）
14. **Header/ProductCard/CartDrawer 三个组件各至少 1 个差异化元素 + 每站 2 个签名视觉元素**，建站前写进 SITE-PLAN.md

## 建站前必读文件
1. D:\site-factory\FACTORY-HANDOFF-v10.md — 工厂交接文档v10（15站收官版，含全周期复盘）
2. D:\site-factory\BUILD-STANDARDS.md — 建站标准
3. D:\site-factory\AGENT-SYSTEM.md — Agent架构与设计铁律
4. D:\site-factory\ERROR-LOG.md — 112条错误教训
5. D:\site-factory\sites\site-015-sim-racing-accessories\nextjs\HANDOFF.md — 最新站交接文档（脚手架母板参考）
6. D:\site-factory\factory\backlog.json — 待建队列
7. D:\site-factory\.agents\skills\web-designer-plugin\SKILL.md — 获奖设计模式
8. D:\site-factory\.agents\skills\frontend-super\SKILL.md — 反AI-slop + CSS 2026

## 建站前 Checklist v10.0（必须全部通过才动代码）

### 产品
- [ ] Shopify 店铺预验证（30+店铺，≥3个200）
- [ ] 多源抓取策略（Shopify + webfetch + 独立站），per-request 15s超时+断点续传
- [ ] 每分类≥20产品（目标30，cap 30）
- [ ] 过滤售空产品（variants.every(!available)）
- [ ] 过滤国际布局变体（UK/DE/Nordic/FR/ND/ISO）
- [ ] 过滤非品类产品（黑名单+人工审核，含本体/大件类目剔除）
- [ ] 产品至少2张图片（优先过滤images<2）
- [ ] material从标题组合推断（不回退"Standard"）
- [ ] Specs按产品差异化（从标题分析生成）
- [ ] 描述>100字符，无字面换行符；标题HTML实体解码，清除®™©符号
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] **⭐⭐ products.ts必须用JSON.stringify生成**
- [ ] **⭐ 图片全部本地化 public/products/（12并发+重试+断点）**
- [ ] **⭐ products.ts 中 0 个 CDN 引用 + 0 跨产品图片复用**
- [ ] **⭐ next/font/google 字体选型前验证存在**

### 设计
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 对照15站总览+轮换池查重（颜色/字体/Hero/卡片不撞车）
- [ ] 提取3-5个独特布局特征写入SITE-PLAN.md
- [ ] **⭐ ProductCard/Header/CartDrawer 各至少1个差异化元素**
- [ ] **⭐ 首页section结构必须差异化**
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] **⭐ CartDrawer 轮换池已满 — 必须设计新方向**
- [ ] 设计差异度 > 60%
- [ ] 产品展示禁止4列等分网格
- [ ] 对照反AI模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能
- [ ] Header含搜索（Search图标+展开输入框）
- [ ] Checkout含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整；购物车和结账不需要登录
- [ ] 支付图标用6个SVG React组件；无社媒按钮
- [ ] CookieBanner necessary-only
- [ ] **⭐ Shop分类切换用button+router.push+AnimatePresence**
- [ ] **⭐⭐ ProductCard图片loading="eager"+skeleton z-0+img z-10**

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
- [ ] 由子agent并行生成，全部交叉引用

### 技术约束
- [ ] **⭐ 脚手架从 SITE-015 母板复制（5min，不从头写）**
- [ ] **⭐ 8件套管道/审计脚本复制模板，只改参数**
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
- [ ] 验证用 node http.get（NO_PROXY=localhost,127.0.0.1）
- [ ] **⭐⭐ dev server 等待时间按products.ts大小调整**
- [ ] **⭐ 复杂node命令写.cjs文件，不用inline -e**
- [ ] **⭐⭐ products.ts必须用JSON.stringify生成**
- [ ] **⭐⭐ Edit工具编辑大脚本后必须read验证**

## 审计五件套（按顺序，失败先修再进下一步）
```
1. node audit-deep.cjs        — 产品审计（SKU/图片/售空/分类/低价/描述）
2. node audit-format.cjs      — 排版格式审计（151项）
3. node audit-policies.cjs    — 政策页条数审计（9页标准）
4. node check-routes.cjs      — 路由 HTTP 200 审计（36路由）
5. 图片 HTTP GET 验证         — 全部 public/products/ 图片返回 200
⚠️ 每项输出要人工复核语境（如产品名含品类关键词≠数据污染，多用途产品合法）
```

## dev server 启动
```powershell
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-016-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3216" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-016-xxx\nextjs"
# 等待时间按products.ts大小：
# ≤80产品(5000行)等15s | 80-150产品(10000行)等20s | 150-200产品(15000行)等30s | >200产品等45s
Start-Sleep -Seconds 30
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3216,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
```

## 12条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed（或 floating+spacer）
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. **产品图全部本地化 public/products/**
6. 政策页对标成熟 DTC 站 + 所有页末尾加地址
7. Checkout 必须含银行卡表单（持卡人+卡号+有效期+CVC）
8. 变体默认选 find(v=>v.available)，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. **products.ts必须用JSON.stringify生成**
11. **ProductCard skeleton z-0 + img z-10（不用opacity门控）**
12. **dev server等待时间按products.ts大小调整**

## Watchdog
node D:\site-factory\factory\watchdog\watchdog.mjs --status
node D:\site-factory\factory\watchdog\watchdog.mjs --fix

## 标准化建站流程（v10.0）
0. 脚手架复制：从 SITE-015 母板复制 config 文件+目录结构，替换品牌名（5min）
1. SITE-PLAN.md（差异化声明：3组件+2签名元素+色板/字体选型+轮换池查重）
2. 管道脚本复制（fetch-products.cjs — 改品类关键词/源列表/分类定义）
3. 产品处理脚本复制（regenerate-products.cjs — ⭐JSON.stringify生成products.ts）
4. 图片下载（download-images.cjs — 12并发+指数退避重试+断点续传，后台并行）
5. 重新生成products.ts（CDN URL → 本地路径，仍用JSON.stringify）
6. 字体选型验证（Google Fonts确认后再写layout.tsx）
7. 设计系统（globals.css + config/site.ts 品牌token替换）
8. 组件开发（Header/ProductCard/CartDrawer差异化，按SITE-PLAN.md声明）
   - ProductCard铁律：skeleton z-0 + img z-10 + loading="eager" + complete检查
9. 首页8区段（差异化section排列）
10. 页面清单复制（shop/product/cart/checkout/search/login/register/account/about/contact/faq）
11. 政策页（子agent并行生成9页）
12. 审计五件套顺序执行（audit-deep → audit-format → audit-policies → check-routes → 图片HTTP验证）
13. 人工复核审计输出语境（防关键词误报）
14. dev server启动等待按products.ts大小梯度
15. 写HANDOFF.md（快速启动/路由清单/产品统计/设计系统/审计结果/待办）

## 时间预算目标
- SITE-016 总 ~7h，v10 优化后目标 ~6h
- 产品1.5h / 图片1h(后台) / 政策1h(子agent) / 组件+页面2.5h / SITE-PLAN 0.5h / 审计1h
- 不允许超过 10h；卡点超过30分钟必须停下反思，对照 ERROR-LOG 找同类教训
```

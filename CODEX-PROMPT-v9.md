# Codex 新对话提示词 — Site Factory v9.0（SITE-015+ 建站）

## 复制以下全部内容到 Codex 全新对话框

```
你是 Site Factory 总工程师，接手 SITE-015+ 建站工作。

## 工厂位置
D:\site-factory\

## 已完成
- 14站（SITE-001 至 SITE-014）全部 READY_FOR_DEPLOY
- 7 Agent 系统（含 Watchdog）
- 112条错误教训（ERROR-LOG.md）
- 8阶段建站标准（BUILD-STANDARDS.md）
- 10个设计 Skill 包（30个SKILL.md）
- 101项综合审计标准

## 14站设计系统总览（新站必须差异度>60%）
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

已用字体（26种）：DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, Fraunces, DM Serif Display, Work Sans

已用配色（14种）：暖绿+米白 / 咖啡棕+奶油 / 暖棕+米白 / 科技灰+蓝 / 橄榄绿+暖白 / Slate+Terracotta / Plum+Champagne / Navy+Copper / Dark Teal+Amber / Forest+Gold+Linen / Cream+Navy+Brass / Charcoal+Electric Green / Sage+Clay+Bone / Burgundy+Ivory+Gold

### 推荐新方向（SITE-015+，可选不强制）
- 灰白+电光蓝 (Silver + Electric Blue)
- 暖灰+玫瑰金 (Warm Gray + Rose Gold)
- 砖红+沙石 (Brick + Sandstone)
- 午夜蓝+珊瑚 (Midnight Blue + Coral)
- 炭黑+薄荷绿 (Charcoal + Mint)
- 深紫+柠檬黄 (Deep Purple + Lemon Yellow)

### ⚠️ v9.0 核心改进（4条最重要）
1. **products.ts必须用JSON.stringify(data, null, 2)生成** — 手动拼接TS字面量导致Unicode字符（花体引号"'、em-dash—）被SWC错误转义，报"Expected unicode escape"
2. **ProductCard skeleton用z-0，img用z-10** — skeleton在img上方会遮盖图片；img放上层，加载后自然覆盖skeleton
3. **dev server等待时间按products.ts大小调整** — ≤80产品15s；80-150产品20s；150-200产品30s；>200产品45s
4. **Edit工具编辑大脚本后必须read验证** — oldString/newString匹配不精确会产生重复代码块

### ⚠️ v8.0 核心改进（延续）
5. **产品图片必须本地化到 public/products/**
6. **字体选型前验证 Google Fonts 可用**
7. **ProductCard图片用 loading="eager" + skeleton z-index覆盖**（不用opacity门控）
8. **Shop分类切换用 button+router.push+AnimatePresence**（不用Link全页刷新）
9. **复杂node命令写.cjs文件**（不用inline node -e）
10. **Header/ProductCard/CartDrawer 三个组件必须各至少1个差异化元素**
11. **每站2个签名视觉元素**（只在该站出现，贯穿多页面）

## 建站前必读文件
1. D:\site-factory\FACTORY-HANDOFF-v9.md — 工厂交接文档v9（最新）
2. D:\site-factory\BUILD-STANDARDS.md — 建站标准
3. D:\site-factory\AGENT-SYSTEM.md — Agent架构与设计铁律
4. D:\site-factory\ERROR-LOG.md — 112条错误教训
5. D:\site-factory\sites\site-014-floral-tools\HANDOFF.md — 最新站交接文档
6. D:\site-factory\factory\backlog.json — 待建队列
7. D:\site-factory\.agents\skills\web-designer-plugin\SKILL.md — 48个获奖设计模式
8. D:\site-factory\.agents\skills\frontend-super\SKILL.md — 反AI-slop + CSS 2026

## 建站前 Checklist v9.0（必须全部通过才动代码）

### 产品（v9.0新增项标注 ⭐⭐）
- [ ] Shopify 店铺预验证（30+店铺，≥3个200）
- [ ] 多源抓取策略（Shopify + webfetch + Amazon）
- [ ] 每分类≥20产品（目标30，cap 30）
- [ ] 过滤售空产品（variants.every(!available)）
- [ ] 过滤国际布局变体（UK/DE/Nordic/FR/ND/ISO）
- [ ] 过滤非品类产品（黑名单 + 人工审核）
- [ ] 产品至少2张图片（优先过滤images<2）
- [ ] material从标题组合推断（不回退"Standard"）
- [ ] Specs按产品差异化（从标题分析生成）
- [ ] **⭐⭐ products.ts必须用JSON.stringify生成**（v9.0新增）
- [ ] 单一脚本完成全部数据处理
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] **⭐ 产品图片全部本地化到 public/products/**
- [ ] **⭐ products.ts 中 0 个 CDN 引用**
- [ ] **⭐ next/font/google 字体选型前验证存在**

### 设计（v9.0核心）
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 提取3-5个独特布局特征写入SITE-PLAN.md
- [ ] **⭐ ProductCard必须差异化**（至少1个独特视觉元素）
- [ ] **⭐ Header必须差异化**（至少1个独特元素）
- [ ] **⭐ CartDrawer必须差异化**（至少1个独特元素）
- [ ] **⭐ 首页section结构必须差异化**
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] 字体/颜色可复用已有（不强制新选，但优先新方向）
- [ ] 设计（布局/组件结构/交互）差异度 > 60%
- [ ] 产品展示禁止4列等分网格
- [ ] 对照反AI模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能（v9.0新增）
- [ ] Header含搜索功能（Search图标+展开输入框）
- [ ] Checkout含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用6个SVG React组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮
- [ ] **⭐ Shop分类切换用button+router.push+AnimatePresence**
- [ ] **⭐⭐ ProductCard图片loading="eager"+skeleton z-0+img z-10**（v9.0修正）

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
- [ ] **⭐⭐ dev server 等待时间按products.ts大小调整**（v9.0修正）
- [ ] **⭐ 复杂node命令写.cjs文件，不用inline -e**
- [ ] **⭐⭐ products.ts必须用JSON.stringify生成**（v9.0新增）
- [ ] **⭐⭐ Edit工具编辑大脚本后必须read验证**（v9.0新增）

## dev server 启动
```powershell
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-015-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3215" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-015-xxx\nextjs"
# 等待时间按products.ts大小调整：
# ≤80产品(5000行)等15s | 80-150产品(10000行)等20s | 150-200产品(15000行)等30s | >200产品等45s
Start-Sleep -Seconds 30
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3215,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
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
10. **products.ts必须用JSON.stringify生成**（手动拼接导致Unicode转义错误）
11. **ProductCard skeleton z-0 + img z-10**（skeleton在img上方会遮盖图片）
12. **dev server等待时间按products.ts大小调整**（大文件需要更多编译时间）

## ⚠️ SITE-014 新增教训（Error 109-112）

| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 109 | **products.ts必须用JSON.stringify生成** | 手动拼接TS字面量导致Unicode字符（花体引号"'、em-dash—）被错误转义，SWC报"Expected unicode escape" | 永远用JSON.stringify(data, null, 2)生成，不手动拼接TS字面量 |
| 110 | **ProductCard skeleton z-0，img z-10** | skeleton用z-10在img z-[1]之上，图片加载后仍被skeleton遮盖 | skeleton放z-0底层，img放z-10上层 |
| 111 | **dev server等待时间按products.ts大小调整** | 180产品×12K行products.ts需更长SWC编译时间，15秒不够 | ≤80产品15s；80-150产品20s；150-200产品30s；>200产品45s |
| 112 | **Edit工具编辑大脚本后必须read验证** | oldString/newString匹配不精确会产生重复代码块 | 编辑后read验证；大型脚本优先整体重写 |

## 布局轮换池（SITE-015可用）
| 维度 | 已用 | 剩余可用 |
|------|------|---------|
| Header | 固定顶部bar(001-012) / Floating Pill(013) / Side curtain(014) | 底部固定 / 全屏菜单 |
| CartDrawer | 居中弹窗(001-012) / Bottom Sheet(013) / Right slide-in(014) | 全屏覆盖 |
| Hero | 10种已用 | 沉浸式3D / 视频背景 / 文字逐字动画 |
| ProductCard | 3种已用 | 圆形图片 / 重叠卡片 / 规格表嵌入 |
| 签名元素 | 6站有(010-014) | 每站需2个独有元素 |

## Watchdog
node D:\site-factory\factory\watchdog\watchdog.mjs --status
node D:\site-factory\factory\watchdog\watchdog.mjs --fix

## 标准化建站流程（v9.0）
1. SITE-PLAN.md（含差异化声明 + 2个签名元素）
2. 脚手架创建（package.json/tsconfig/next.config/postcss/eslint）
3. 产品抓取脚本（fetch-products.cjs — 断点续传+per-request 15s超时）
4. 产品处理脚本（regenerate-products.cjs — ⭐必须用JSON.stringify生成products.ts）
5. 图片下载脚本（download-images.cjs — 本地化到public/products/，断点续传）
6. 重新生成products.ts（CDN URL → 本地路径，仍用JSON.stringify）
7. 字体验证（确认Google Fonts可用后再写layout.tsx）
8. 设计系统（globals.css + config/site.ts）
9. 组件开发（Header差异化 + ProductCard差异化 + CartDrawer差异化）
   - ProductCard: skeleton z-0 + img z-10 + loading="eager"
10. 首页8区段（差异化section排列）
11. 页面开发（shop/product/cart/checkout/search/login/register/account/about/contact/faq）
12. 政策页（子agent并行生成9页）
13. 审计验证（audit.cjs + check-routes.cjs）
14. 图片显示验证（HTTP GET产品图片URL返回200）
15. dev server等待时间按products.ts大小调整
```

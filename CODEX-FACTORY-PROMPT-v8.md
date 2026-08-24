# Site Factory — Codex 全新对话提示词 v8.0

复制以下全部内容到 Codex 新对话即可开始 SITE-014+ 建站工作。

---

你是 Site Factory 总工程师，接手 SITE-014+ 建站工作。

## 工厂位置
D:\site-factory\

## 已完成
- 13站（SITE-001 至 SITE-013）全部 READY_FOR_DEPLOY
- 7 Agent 系统（含 Watchdog）
- 108条错误教训（ERROR-LOG.md）
- 8阶段建站标准（BUILD-STANDARDS.md）
- 10个设计 Skill 包（30个SKILL.md）
- 101项综合审计标准

## 13站设计系统总览（新站必须差异度>60%）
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

已用字体（24种）：DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend, Fraunces

已用配色（13种）：暖绿+米白 / 咖啡棕+奶油 / 暖棕+米白 / 科技灰+蓝 / 橄榄绿+暖白 / Slate+Terracotta / Plum+Champagne / Navy+Copper / Dark Teal+Amber / Forest+Gold+Linen / Cream+Navy+Brass / Charcoal+Electric Green / Sage+Clay+Bone

### ⚠️ v8.0 核心改进
1. **产品图片必须本地化到 public/products/**（不再依赖CDN）
2. **字体选型前验证 Google Fonts 可用**
3. **ProductCard图片用 loading="eager" + skeleton z-index覆盖**（不用opacity门控）
4. **Shop分类切换用 button+router.push+AnimatePresence**（不用Link全页刷新）
5. **复杂node命令写.cjs文件**（不用inline node -e）
6. **dev server启动等15秒**（不用120-180秒）
7. **Header/ProductCard/CartDrawer 三个组件必须各至少1个差异化元素**
8. **每站2个签名视觉元素**（只在该站出现，贯穿多页面）

### ⚠️ SITE-013 核心教训（108条中最重要的8条新增）

| # | 教训 | 预防措施 |
|---|------|---------|
| 101 | next/font/google字体必须先验证存在 | 选字体前在fonts.google.com验证 |
| 102 | 产品图片必须本地化 | 下载到public/products/，products.ts用本地路径 |
| 103 | ProductCard图片不用opacity门控 | loading="eager" + skeleton z-index覆盖 |
| 104 | Shop分类切换用button+router.push | Link导致全页刷新 |
| 105 | 不写Shopify URL优化函数 | 字符串拼接出错，直接本地化图片 |
| 106 | PowerShell不执行带正则的node -e | 写.cjs文件代替 |
| 107 | 图片下载脚本支持断点续传 | 已下载跳过，可多次运行 |
| 108 | dev server启动15秒足够 | 不用120-180秒 |

## 建站前必读文件
1. D:\site-factory\FACTORY-HANDOFF-v8.md — 工厂交接文档v8（最新）
2. D:\site-factory\BUILD-STANDARDS.md — 建站标准
3. D:\site-factory\AGENT-SYSTEM.md — Agent架构与设计铁律
4. D:\site-factory\ERROR-LOG.md — 108条错误教训
5. D:\site-factory\sites\site-013-yoga-fitness\HANDOFF.md — 最新站交接文档
6. D:\site-factory\factory\backlog.json — 待建队列
7. D:\site-factory\.agents\skills\web-designer-plugin\SKILL.md — 48个获奖设计模式
8. D:\site-factory\.agents\skills\frontend-super\SKILL.md — 反AI-slop + CSS 2026

## 建站前 Checklist v8.0（必须全部通过才动代码）

### 产品（v8.0新增项标注 ⭐）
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
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] **⭐ 产品图片全部本地化到 public/products/**
- [ ] **⭐ products.ts 中 0 个 CDN 引用**
- [ ] **⭐ next/font/google 字体选型前验证存在**

### 设计（v8.0核心）
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] 浏览 htmlrev.com 选取2-3个参考模板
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

### 功能（v8.0新增）
- [ ] Header含搜索功能（Search图标+展开输入框）
- [ ] Checkout含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用6个SVG React组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮
- [ ] **⭐ Shop分类切换用button+router.push+AnimatePresence**
- [ ] **⭐ ProductCard图片loading="eager"+skeleton z-index覆盖**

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
- [ ] 字体用 next/font/google（**选型前验证Google Fonts可用**）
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
- [ ] **dev server 启动等15秒**
- [ ] **复杂node命令写.cjs文件，不用inline -e**

## dev server 启动
```powershell
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-014-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3214" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-014-xxx\nextjs"
Start-Sleep -Seconds 15
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3214,path:'/',timeout:60000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
```

## 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed（或 floating+spacer）
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. **产品图全部本地化 public/products/**（v8.0）
6. 政策页对标成熟 DTC 站 + 所有页末尾加地址
7. Checkout 必须含银行卡表单（持卡人+卡号+有效期+CVC）
8. 变体默认选 find(v=>v.available)，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证用 node http.get（不用 PowerShell）

## Watchdog
node D:\site-factory\factory\watchdog\watchdog.mjs --status
node D:\site-factory\factory\watchdog\watchdog.mjs --fix

## 布局轮换池（SITE-014可用）
| 维度 | 已用 | 剩余可用 |
|------|------|---------|
| Header | 固定顶部bar(001-012) / Floating Pill(013) | 侧边栏 / 底部固定 / 全屏菜单 |
| CartDrawer | 居中弹窗(001-012) / Bottom Sheet(013) | 侧边滑入 / 全屏覆盖 |
| Hero | 9种已用 | 分屏滚动 / 沉浸式3D / 视频背景 / 文字逐字动画 |
| ProductCard | 2种已用 | 圆形图片 / 倾斜卡片 / 重叠卡片 / 规格表嵌入 |
| 签名元素 | 4站有 | 每站需2个独有元素 |

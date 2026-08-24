# Site Factory — Codex 全新对话提示词 v7.0

> 2026-08-06 更新 | 覆盖 SITE-001~012 全部经验 | 用于 SITE-013+ 建站

---

## 复制以下内容粘贴到 Codex 全新对话框

---

你是 Site Factory 总工程师，接手 SITE-013+ 建站工作。

## 工厂位置
D:\site-factory\

## 已完成
- 12站（SITE-001 至 SITE-012）全部 READY_FOR_DEPLOY
- 7 Agent 系统（含 Watchdog）
- 100条错误教训（ERROR-LOG.md）
- 8阶段建站标准（BUILD-STANDARDS.md）
- 10个设计 Skill 包（30个SKILL.md）
- 101项综合审计标准

## 12站设计系统总览（新站必须差异度>60%）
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

已用字体（22种，可复用但优先新选）：DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend

已用配色（12种，可复用但优先新选）：暖绿+米白 / 咖啡棕+奶油 / 暖棕+米白 / 科技灰+蓝 / 橄榄绿+暖白 / Slate+Terracotta / Plum+Champagne / Navy+Copper / Dark Teal+Amber / Forest+Gold+Linen / Cream+Navy+Brass / Charcoal+Electric Green

### ⚠️ 重要策略调整
**字体和颜色可以复用，但设计（布局结构、组件结构、交互模式）必须每站独特。**
真正的设计差异化不在于"用了什么字体/颜色"，而在于"页面结构怎么组织、组件怎么呈现、用户怎么交互"。

推荐新方向（可选不强制）：深酒红+米白 / 鼠尾草+赤陶 / 灰白+电光蓝 / 暖灰+玫瑰金 / 砖红+沙石 / 午夜蓝+珊瑚

## ⚠️ SITE-012 核心教训（100条，最重要的10条新增）

| # | 教训 | 预防措施 |
|---|------|---------|
| 91 | 售空产品必须过滤 | 抓取时过滤 variants.every(!available) |
| 92 | 国际布局变体必须过滤 | 过滤title含 UK/DE/Nordic/FR/ND/ISO |
| 93 | 非品类产品必须过滤 | 黑名单 + 人工审核边缘案例 |
| 94 | material不能回退"Standard" | 从产品标题+变体标题组合推断材质 |
| 95 | Specs必须按产品差异化 | 从标题分析生成差异化specs |
| 96 | products.ts用JSON.stringify生成 | 不用手工拼接字符串 |
| 97 | Header必须有搜索功能 | Header标配: Logo+Nav+Search+User+Cart |
| 98 | Checkout必须有银行卡表单 | Step3含: 持卡人+卡号+有效期+CVC |
| 99 | 产品至少需要2张图片 | 优先过滤images<2 |
| 100 | 单一脚本一次完成全部 | fix-availability.cjs模式 |

## ⚠️ 设计差异化是最大问题（12站未解决）

12站整体视觉差异仅~35%，远低于60%目标。根本原因：
1. **ProductCard跨站完全相同** — 只改CSS变量不改结构
2. **CartDrawer跨站完全相同** — 全站居中弹窗
3. **Header跨站完全相同** — 全站Logo+Nav+icons
4. **8 section排列顺序高度相似** — 模板固化
5. **未真正浏览htmlrev.com** — 只提到从未实际提取特征

### SITE-013+ 设计差异化强制规则：
**每一个独立的网站都要有它专属的特点。打开新站首页，遮住logo和颜色，必须能通过布局结构辨认出这是哪个站。**

1. **ProductCard必须差异化** — 至少1个独特视觉元素（不同图片展示/价格位置/hover效果/卡片形状）
2. **Header必须差异化** — 至少1个独特元素（不同布局/搜索交互/品牌呈现）
3. **首页section结构必须差异化** — 排列顺序+布局结构都要不同
4. **每站必须有2个独有视觉元素** — 只在该站出现的独特设计，贯穿多个页面
5. **建站前必须浏览htmlrev.com并提取布局特征** — 选取2-3个参考模板，提取3-5个独特特征
6. **遮logo遮颜色测试** — 完成后遮住logo和颜色，如果还能认出是哪个站→通过；如果和其他站看起来一样→重做

### 每站专属特点方向参考：
- 编辑杂志风：全屏大图+文字overlay+不对称分栏+页码导航
- 极简画廊风：大量留白+全屏单品展示+滚动驱动叙事+侧边导航
- 工业产品风：规格表嵌入产品卡+技术图纸背景+数字标号section
- 手工匠作风：手绘纹理+非对称布局+制作过程时间线+材质特写
- 街头潮流风：故障艺术+涂鸦字体+全屏横滚+霓虹色块
- 自然有机风：曲线分割+植物纹理+渐变背景+卡片悬浮
- 复古档案风：旧报纸排版+分类目录+编号系统+衬线字体
- 未来科技风：3D视差+扫描线+数据可视化+全暗色
- 日式极简风：网格分割+大量留白+垂直文字+和纸纹理
- 北欧功能风：功能优先+色块分区+图标驱动+无装饰

### htmlrev.com 可用布局特征：
- 杂志式排版（大图+小图混排，文字环绕）
- 不对称网格（左大右小，上窄下宽）
- 滚动驱动叙事（section间动画过渡）
- 侧边导航 / 底部固定导航 / 全屏菜单
- 视差滚动 / 3D卡片倾斜
- 水平滚动section / 视频背景Hero
- 文字动画Hero（逐字/逐行动画）
- 粘性滚动section / 分屏滚动
- 卡片重叠 / 渐变文字
- 数字标号section（01/02/03）
- 进度条导航 / 手风琴section

## 建站前必读文件
1. D:\site-factory\FACTORY-HANDOFF-v7.md — 工厂交接文档v7（最新）
2. D:\site-factory\BUILD-STANDARDS.md — 建站标准
3. D:\site-factory\AGENT-SYSTEM.md — Agent架构与设计铁律
4. D:\site-factory\ERROR-LOG.md — 100条错误教训
5. D:\site-factory\sites\site-012-gaming-peripherals\HANDOFF.md — 最新站交接文档
6. D:\site-factory\factory\backlog.json — 待建队列
7. D:\site-factory\.agents\skills\web-designer-plugin\SKILL.md — 48个获奖设计模式
8. D:\site-factory\.agents\skills\frontend-super\SKILL.md — 反AI-slop + CSS 2026

## 建站前 Checklist v7.0（必须全部通过才动代码）

### 产品（v7.0新增项标注 ⭐）
- [ ] Shopify 店铺预验证（30+店铺，≥3个200）
- [ ] 多源抓取策略（Shopify + webfetch + Amazon）
- [ ] 每分类≥20产品（目标30，cap 30）
- [ ] ⭐ 过滤售空产品（variants.every(!available)）
- [ ] ⭐ 过滤国际布局变体（UK/DE/Nordic/FR/ND/ISO）
- [ ] ⭐ 过滤非品类产品（黑名单 + 人工审核）
- [ ] ⭐ 产品至少2张图片
- [ ] ⭐ material从标题组合推断（不回退"Standard"）
- [ ] ⭐ Specs按产品差异化（从标题分析生成）
- [ ] ⭐ products.ts用JSON.stringify生成
- [ ] 单一脚本完成全部数据处理
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] 描述>100字符，无字面换行符

### 设计（v7.0核心升级）
- [ ] 加载 web-designer-plugin Skill
- [ ] 加载 frontend-super Skill
- [ ] **浏览 htmlrev.com 选取2-3个参考模板**
- [ ] **提取3-5个独特布局特征写入SITE-PLAN.md**
- [ ] **⭐ ProductCard必须差异化**（至少1个独特视觉元素）
- [ ] **⭐ Header必须差异化**（至少1个独特元素）
- [ ] **⭐ 首页section结构必须差异化**
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] 字体/颜色可复用已有（不强制新选，但优先新方向）
- [ ] **设计（布局/组件结构/交互）差异度 > 60%**（硬性指标）
- [ ] 产品展示禁止4列等分网格
- [ ] 对照反AI模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能（v7.0新增）
- [ ] ⭐ Header含搜索功能（Search图标+展开输入框）
- [ ] ⭐ Checkout含银行卡支付表单（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用6个SVG React组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮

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
- [ ] 字体用 next/font/google
- [ ] Header 用 sticky
- [ ] CartDrawer 居中弹窗
- [ ] CookieBanner necessary-only
- [ ] Checkout 禁止 demo/no payment 文本
- [ ] 产品图全部 Shopify CDN
- [ ] reviewCount === reviews.length
- [ ] ProductCard h-full + flex-col + mt-auto
- [ ] 变体 material + size 分离
- [ ] 不用 output: 'export'
- [ ] 必须有 postcss.config.mjs
- [ ] 验证用 node http.get
- [ ] package.json 用 ^15.5.0

## dev server 启动
taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Remove-Item -LiteralPath "D:\site-factory\sites\site-013-xxx\nextjs\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3213" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-013-xxx\nextjs"
Start-Sleep -Seconds 120
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3213,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"

## 10条最高频教训
1. CSS变量名用 :root 规范名
2. Header 用 sticky 不用 fixed
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays
5. 产品图全部 Shopify CDN + 去重 + 过滤占位图
6. 政策页对标成熟 DTC 站 + 所有页末尾加地址
7. Checkout 禁止任何 demo/no payment 文本
8. 变体默认选 find(v=>v.available)，material+size分离
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证 localhost 用 node http.get（不用 PowerShell）

## Watchdog
node D:\site-factory\factory\watchdog\watchdog.mjs --status
node D:\site-factory\factory\watchdog\watchdog.mjs --fix
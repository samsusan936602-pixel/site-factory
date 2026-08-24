# Site Factory — 工厂级交接文档 v7.0

> 覆盖 Site-001 至 Site-012 全部建站经验、教训、流程优化。
> 用于在新对话中接续 Site-013+ 建站工作。
> 更新日期：2026-08-06

---

## 一、工厂总览

### 已完成站点（12站）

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

---

## 二、SITE-012 建站复盘 — 问题与教训

### 2.1 产品数据质量（最大问题，反复修复5+轮）

| 问题 | 原因 | 影响 | 修复轮次 | 解决方案 |
|------|------|------|---------|---------|
| 43个售空产品混入 | 只过滤了无价格/无图片，未过滤available:false | 用户看到大量SOLD OUT | 3轮 | 抓取时过滤`variants.every(v => !v.available)`的产品 |
| 国际布局变体混入(UK/DE/Nordic/FR) | 分类函数只看关键词不看布局后缀 | 美国站出现欧洲布局产品 | 2轮 | 过滤title含` UK/ DE/ Nordic/ FR/ ND/ ISO`的keycap产品 |
| 虚假$4.99商品用捐赠图 | 手动添加的fake item复用了其他产品图片 | 图片与产品不对应 | 2轮 | 从raw-products.json中找真实$3.99-$6.99产品替换 |
| GMMK Numpad PCB分类错误 | 标题含"pad"被分到mousepads | 键盘PCB出现在鼠标垫分类 | 1轮 | 分类后人工审核边缘案例 |
| 非游戏产品混入 | RMA包装材料/网路摄像头/TCG卡牌/桌游通过关键词匹配进入 | 分类不相关 | 2轮 | 增加黑名单过滤 |
| material大量"Standard" | 变体材质提取只看变体标题不看产品标题 | 117个变体材质为Standard | 1轮 | 从产品标题+变体标题组合推断材质 |
| Specs全品类统一 | 每个分类所有产品共享相同5条specs | 缺乏产品差异化 | 1轮 | 从标题分析生成差异化specs |
| products.ts语法错误 | JSON.stringify生成双引号与audit脚本的单引号正则不匹配 | dev server 500 | 2轮 | 统一用JSON.stringify生成，audit脚本用双引号正则 |
| 描述含字面换行符 | Shopify body_html中的\n被写入TS字符串 | SWC解析错误 | 1轮 | 处理时用.replace(/\n/g, ' ')替换 |

### 2.2 新增教训（Error 91-100）

| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 91 | **售空产品必须过滤** | Shopify返回的产品variant可能available:false | 抓取时过滤所有变体不可用的产品 + 只保留available变体 |
| 92 | **国际布局变体必须过滤** | Shopify店铺含多国布局(US/UK/DE/FR/ND) | 美国站过滤title含 UK/DE/Nordic/FR/ND/ISO 的产品 |
| 93 | **非品类产品必须过滤** | 关键词匹配误分类(RMA包装/TCG卡牌/摄像头) | 增加黑名单 + 分类后人工审核边缘案例 |
| 94 | **material不能回退为"Standard"** | 变体标题不含材质关键词时直接回退 | 从产品标题+变体标题组合推断材质 |
| 95 | **Specs必须按产品差异化** | 品类统一specs缺乏差异化 | 从标题分析生成（如标题含"cherry"→Profile=Cherry） |
| 96 | **products.ts必须用JSON.stringify生成** | 手工拼接字符串易出引号/换行错误 | 所有字符串值用JSON.stringify，audit脚本用双引号正则 |
| 97 | **Header必须有搜索功能** | SITE-012最初Header无搜索按钮 | Header标配: Logo + Nav + Search + User + Cart + Menu |
| 98 | **Checkout必须有银行卡支付表单** | SITE-012最初只有3步无支付输入 | Step 3必须含: 持卡人姓名 + 卡号(格式化) + 有效期 + CVC |
| 99 | **产品至少需要2张图片** | 单图产品视觉单薄 | 抓取时过滤images.length < 2的产品(可放宽到1张但优先2+) |
| 100 | **单一脚本必须一次完成全部数据处理** | 多个中间脚本导致状态不可追溯 | fix-availability.cjs模式: 抓取→过滤→分类→变体→图片→充实→输出 |

### 2.3 设计同质化（核心问题，12站未解决）

**12站设计相似度分析：**

| 维度 | 实际差异度 | 问题 |
|------|-----------|------|
| 配色 | 65%+ | ✅ 达标（12种不重复） |
| 字体 | 100% | ✅ 达标（22种不重复） |
| Hero布局 | ~45% | ⚠️ 改善但仍为"大标题+图片+CTA"变体 |
| 分类展示 | ~40% | ⚠️ bento/列表/标签云变体，但本质相似 |
| 产品展示 | ~35% | ⚠️ 网格/列表/非对称，但ProductCard几乎相同 |
| 导航 | ~15% | ❌ 全站sticky top bar |
| 动画 | ~40% | ⚠️ 全站RevealOnScroll + hover效果 |
| Section结构 | ~25% | ❌ 8 section排列顺序高度相似 |
| ProductCard | ~10% | ❌ 跨站几乎只改CSS变量 |
| CartDrawer | ~5% | ❌ 全站相同的居中弹窗结构 |
| **整体视觉差异** | **~35%** | **❌ 未达到60%目标** |

**根本原因：**
1. **组件结构复用** — Header/Footer/ProductCard/CartDrawer 跨站只改CSS变量不改结构
2. **8 section模板固化** — BUILD-STANDARDS要求8个section但没要求视觉处理差异化
3. **未真正浏览参考网站** — 虽然提到htmlrev.com但从未实际提取布局特征应用
4. **ProductCard完全相同** — 12站的ProductCard结构完全一样：图+标题+价格+quick-add
5. **CartDrawer完全相同** — 12站的购物车抽屉结构完全一样

**核心教训：换色换字不等于换设计。每一个独立的网站都要有它专属的特点。**

真正的设计差异化需要：
- 不同的页面布局结构（不只是不同的CSS class）
- 不同的组件视觉语言（ProductCard不应该跨站相同）
- 不同的交互模式（不是每站都用同样的hover效果）
- 不同的section节奏（不是每站都按相同顺序堆叠8个section）
- 每站有1-2个**只在那个站出现的视觉元素**
- **每个网站第一眼就能看出它和其他站不同** — 不是靠颜色字体分辨，而是靠布局/结构/交互

**SITE-013+ 强制要求：打开新站首页，遮住logo和颜色，必须能通过布局结构辨认出这是哪个站。**

12站当前问题：遮住logo和颜色后，12站的首页看起来几乎一样。
SITE-013+目标：遮住logo和颜色后，每站首页有完全不同的视觉结构。

### 每站专属特点示例（SITE-013+ 参考方向）

| 站点方向 | 专属特点构想 |
|---------|-------------|
| 编辑杂志风 | 全屏大图+文字overlay+不对称分栏+页码导航 |
| 极简画廊风 | 大量留白+全屏单品展示+滚动驱动叙事+侧边导航 |
| 工业产品风 | 规格表嵌入产品卡+技术图纸背景+数字标号section |
| 手工匠作风 | 手绘纹理+非对称布局+产品制作过程时间线+材质特写 |
| 街头潮流风 | 故障艺术+涂鸦字体+全屏横滚产品+霓虹色块 |
| 自然有机风 | 曲线分割+植物纹理+渐变背景+卡片悬浮+不规则网格 |
| 复古档案风 | 旧报纸排版+分类目录+编号系统+棕褐色调+衬线字体 |
| 未来科技风 | 3D视差+扫描线动画+数据可视化+全暗色+单色高亮 |
| 日式极简风 | 网格分割+大量留白+垂直文字+和纸纹理+低饱和 |
| 北欧功能风 | 功能优先+色块分区+图标驱动+无装饰+高对比 |

---

## 三、12站设计系统总览（新站必须差异度>60%）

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

### 已用字体（22种，可复用但优先新选）
DM Sans, Instrument Serif, Playfair Display, Inter, Space Grotesk, Geist, Geist Mono, Outfit, JetBrains Mono, Sora, Cormorant Garamond, Figtree, Bricolage Grotesque, Hanken Grotesk, Newsreader, Manrope, Spectral, Plus Jakarta Sans, Lora, Mulish, Chakra Petch, Lexend

### 已用配色（12种，可复用但优先新选）
1. 暖绿+米白 / 2. 咖啡棕+奶油 / 3. 暖棕+米白 / 4. 科技灰+蓝 / 5. 橄榄绿+暖白 / 6. Slate+Terracotta / 7. Plum+Champagne / 8. Navy+Copper / 9. Dark Teal+Amber / 10. Forest+Gold+Linen / 11. Cream+Navy+Brass / 12. Charcoal+Electric Green

### ⚠️ 重要策略调整（v7.0）
**字体和颜色可以复用，但设计（布局结构、组件结构、交互模式）必须差异化。**
- 字体/颜色：可选新方向也可复用已有，不作为差异化硬性指标
- 设计：布局结构、ProductCard/Header/Footer/CartDrawer结构、首页section排列、交互模式必须每站独特
- 真正的设计差异化不在于"用了什么字体/颜色"，而在于"页面结构怎么组织、组件怎么呈现、用户怎么交互"

### 推荐新方向（SITE-013+，可选不强制）
- 深酒红+米白 (Burgundy #5C1A1B + Ivory #FFFFF0)
- 鼠尾草+赤陶 (Sage #9CAF88 + Terracotta #C67B5C)
- 灰白+电光蓝 (Silver #E8E8E8 + Electric Blue #0066FF)
- 暖灰+玫瑰金 (Warm Gray #8B8378 + Rose Gold #B76E79)
- 砖红+沙石 (Brick #8B4513 + Sandstone #D2B48C)
- 午夜蓝+珊瑚 (Midnight Blue #191970 + Coral #FF7F50)

---

## 四、设计差异化改进计划（SITE-013+ 核心变更）

### 4.1 问题诊断

12站最大的设计问题不是配色或字体，而是**组件结构同质化**：

- **ProductCard**: 12站完全相同结构（图+标题+价格+quick-add按钮）
- **CartDrawer**: 12站完全相同结构（居中弹窗+商品列表+小计+结账按钮）
- **Header**: 12站完全相同结构（Logo+Nav+icons）
- **Footer**: 12站完全相同结构（4列+newsletter+payment icons）
- **Homepage**: 12站都是8个section按相似顺序排列

### 4.2 SITE-013+ 设计差异化强制规则

**规则1: ProductCard必须差异化**
每站的ProductCard必须有至少1个独特视觉元素：
- 不同的图片展示方式（圆形/倾斜/重叠/边框装饰）
- 不同的价格展示位置（图片上/标题下/底部bar）
- 不同的hover效果（不是每站都是quick-add overlay）
- 不同的卡片形状（不是每站都是矩形圆角）

**规则2: Header必须差异化**
每站的Header必须有至少1个独特元素：
- 不同的布局（不只是Logo左Nav右）
- 不同的公告栏处理
- 不同的搜索交互（下拉/全屏/侧边）
- 不同的品牌logo呈现

**规则3: 首页section结构必须差异化**
- 8个section的排列顺序必须在站点间产生显著差异
- 至少2个section采用与已有站点完全不同的布局结构
- 不允许连续2个section使用相同的视觉处理

**规则4: 每站必须有2个独有视觉元素**
- 只在该站出现的独特设计元素（不只是配色/字体不同）
- 例如：SITE-010的Seed Catalog编号、SITE-011的Night Sky渐变条
- 这些元素必须出现在多个页面，不只是首页

**规则5: 建站前必须浏览htmlrev.com并提取布局特征**
- 选取2-3个参考模板
- 提取每个模板的3-5个独特布局特征
- 将特征写入SITE-PLAN.md
- 在实现阶段应用这些特征

### 4.3 htmlrev.com 布局特征库

从htmlrev.com参考模板提取的可应用布局特征：

| 特征 | 描述 | 适用品类 | 已用站点 |
|------|------|---------|---------|
| 杂志式排版 | 大图+小图混排，文字环绕 | 编辑/内容型 | 无 |
| 不对称网格 | 左大右小或上窄下宽 | 所有 | 012(partial) |
| 滚动驱动叙事 | section间用动画过渡 | 品牌/故事型 | 无 |
| 侧边导航 | 固定侧边栏导航 | 所有 | 无 |
| 底部固定导航 | 底部固定bar导航 | 移动端 | 无 |
| 全屏菜单 | 点击展开全屏菜单 | 所有 | 无 |
| 视差滚动 | 背景与前景不同速度 | 视觉型 | 无 |
| 3D卡片倾斜 | 鼠标移动产生3D倾斜 | 产品展示 | 无 |
| 水平滚动section | 整个section水平滚动 | 产品展示 | 008(partial) |
| 视频背景Hero | Hero用视频而非图片 | 所有 | 无 |
| 文字动画Hero | 标题文字逐字/逐行动画 | 所有 | 无 |
| 粘性滚动section | section滚动时固定在视口 | 品牌故事 | 无 |
| 分屏滚动 | 左右两列独立滚动 | 所有 | 无 |
| 卡片重叠 | 产品卡片部分重叠 | 产品展示 | 无 |
| 渐变文字 | 标题用渐变色填充 | 所有 | 012(partial) |
| 悬浮卡片 | 卡片悬浮在背景上方 | 所有 | 无 |
| 全宽图片section | 整个section是一张图 | 品牌故事 | 无 |
| 数字标号 | 用大数字01/02/03标记section | 教程/指南 | 无 |
| 进度条导航 | 页面顶部进度条 | 长页面 | 无 |
| 手风琴section | section内容可展开收起 | FAQ/指南 | 010(partial) |

---

## 五、100条累计教训（12站）

### 10条最高频教训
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

### SITE-012 新增教训（Error 91-100）
| # | 教训 | 原因 | 预防 |
|---|------|------|------|
| 91 | 售空产品必须过滤 | available:false未过滤 | 抓取时过滤 |
| 92 | 国际布局变体必须过滤 | UK/DE/Nordic/FR混入 | 标题含布局后缀的过滤 |
| 93 | 非品类产品必须过滤 | RMA/TCG/摄像头误分类 | 黑名单+人工审核 |
| 94 | material不能回退"Standard" | 变体标题无材质关键词 | 从产品标题组合推断 |
| 95 | Specs必须按产品差异化 | 品类统一模板 | 从标题分析生成 |
| 96 | products.ts用JSON.stringify | 手工拼接引号错误 | 统一JSON.stringify |
| 97 | Header必须有搜索功能 | 最初无搜索按钮 | Header标配含Search |
| 98 | Checkout必须有银行卡表单 | 最初无支付输入 | Step3含卡号/有效期/CVC |
| 99 | 产品至少需要2张图片 | 单图视觉单薄 | 优先过滤images<2 |
| 100 | 单一脚本一次完成全部 | 多脚本状态不可追溯 | fix-availability.cjs模式 |

---

## 六、建站前 Checklist v7.0（SITE-013+）

### 产品（v7.0新增项标注 ⭐）
- [ ] Shopify 店铺预验证（30+店铺，≥3个200）
- [ ] 多源抓取策略（Shopify + webfetch + Amazon）
- [ ] 每分类≥20产品（目标30，cap 30）
- [ ] ⭐ **过滤售空产品**（variants.every(!available)）
- [ ] ⭐ **过滤国际布局变体**（UK/DE/Nordic/FR/ND/ISO）
- [ ] ⭐ **过滤非品类产品**（黑名单 + 人工审核）
- [ ] ⭐ **产品至少2张图片**（优先过滤images<2）
- [ ] ⭐ **material从标题组合推断**（不回退"Standard"）
- [ ] ⭐ **Specs按产品差异化**（从标题分析生成）
- [ ] ⭐ **products.ts用JSON.stringify生成**（不用手工拼接）
- [ ] 单一脚本完成全部（fix-availability.cjs模式）
- [ ] 变体图片轮转分配
- [ ] 描述>100字符，无字面换行符
- [ ] 含$3.99-$6.99低价商品（真实产品+真实图片）
- [ ] 抓取速率5s/请求 + 3次重试

### 设计（v7.0核心升级）
- [ ] **加载 web-designer-plugin Skill**
- [ ] **加载 frontend-super Skill**
- [ ] **浏览 htmlrev.com 选取2-3个参考模板**
- [ ] **提取3-5个独特布局特征写入SITE-PLAN.md**
- [ ] **⭐ ProductCard必须差异化**（至少1个独特视觉元素）
- [ ] **⭐ Header必须差异化**（至少1个独特元素）
- [ ] **⭐ 首页section结构必须差异化**（排列顺序+布局结构）
- [ ] **⭐ 每站必须有2个独有视觉元素**
- [ ] 字体/颜色可复用已有（不强制新选，但优先新方向）
- [ ] **设计（布局/组件结构/交互）差异度 > 60%**（这是硬性指标）
- [ ] 产品展示禁止4列等分网格
- [ ] 每站有标志性设计特征
- [ ] 对照反AI模式清单检查
- [ ] cubic-bezier(0.32, 0.72, 0, 1)

### 功能（v7.0新增）
- [ ] ⭐ **Header含搜索功能**（Search图标+展开输入框）
- [ ] ⭐ **Checkout含银行卡支付表单**（持卡人+卡号+有效期+CVC）
- [ ] Header含User图标（未登录→/login，已登录→/account）
- [ ] 登录/注册/账户页面完整
- [ ] 支付图标用6个SVG React组件
- [ ] 购物车和结账不需要登录
- [ ] 无社媒按钮

### 政策页（不变）
- [ ] Terms ≥29条（JAMS+FAA+集体诉讼放弃）
- [ ] Privacy ≥19条（CCPA+CPRA+COPPA+CAN-SPAM+Do Not Sell）
- [ ] Shipping ≥11条（PO Box+APO/FPO+HI/AK+末尾地址）
- [ ] Returns ≥10条（7天窗口+换货+退货标签+高价值$500）
- [ ] Refund ≥10条
- [ ] Warranty 按行业标准
- [ ] Cookie Policy ≥8条
- [ ] Prop 65 页面
- [ ] Accessibility ≥7条+末尾地址
- [ ] Contact / FAQ / 品类特定指南页面
- [ ] Footer 有 Do Not Sell + Prop65 + Cookie + Accessibility 链接
- [ ] 所有政策页末尾统一加物理地址

### 技术约束（不变）
- [ ] Next.js 15 + React 19 + Tailwind v4 + Zustand 5 + Framer Motion 11
- [ ] 字体用 next/font/google
- [ ] Header 用 sticky
- [ ] CartDrawer 居中弹窗
- [ ] CookieBanner necessary-only
- [ ] Checkout 禁止 demo/no payment 文本
- [ ] 产品图全部 Shopify CDN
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

---

## 八、布局轮换池状态（SITE-013可用）

| 维度 | 已用模式 | 剩余可用 |
|------|---------|---------|
| Hero | 左右分栏(004) / 全屏满铺(006) / Z轴堆叠(007) / Diagonal(008) / Grid Collage(009) / Minimal Editorial(010) / Text-Driven(011) / Full-width dynamic(012) | 2种：分屏滚动 / 沉浸式3D |
| 分类展示 | Bento(007) / 横向滚动(008) / 列表(006) / 大特征卡(009) / Accordion(010) / Tag Cloud(011) / Grid Collage(012) | 2种：网格拼贴 / 悬浮标签云 |
| 产品展示 | 4列网格(多站) / Masonry(009) / Carousel(010) / List+Thumbnail(011) / Asymmetric(012) | 2种：大图+详情 / 轮播+缩略图 |
| 导航 | 固定顶部bar(全站) | 2种：侧边栏 / 底部固定 |
| 动画 | RevealOnScroll(全站) / staggered / parallax / Magnetic / liquid-morph / RGB pulse(012) | 2种：全屏滚动 / 3D视差 |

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

**SITE-012效率分析：**
- 产品抓取效率提升（多源策略+webfetch备源生效）
- 政策页效率最优（子agent并行生成）
- **质量门禁耗时最长（4h）** — 售空产品/国际布局/虚假商品/材质/specs反复修复
- 如果一次性做好产品过滤，可节省3h+
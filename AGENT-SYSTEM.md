# Site Factory — 多Agent架构与职责分工 v4.0

> **历史架构参考。当前执行规则以 [BUILD-STANDARDS.md](./BUILD-STANDARDS.md) 和 [FACTORY-HANDOFF-v11.md](./FACTORY-HANDOFF-v11.md) 为准。** 角色可以由单个执行者承担，委派遵循用户/运行环境授权；旧文中的强制多 Agent、Double-Bezel、固定八区段、字体黑名单、CDN 图与“差异度”数字等不再作为通用门槛。实际 scheduler/状态 schema 的 v11 迁移仍是待实施工作。

> 2026-07-22 重构  
> 核心目标：Agent隔离 + 清晰职责 + 高级感设计 + Skill驱动

---

## 一、设计标杆（GitHub开源项目研究）

### 1.1 参考项目

| 项目 | Stars | 核心值得学习 |
|------|-------|-------------|
| [vercel/commerce](https://github.com/vercel/commerce) | 14.2k | RSC + Server Actions + Suspense + useOptimistic, Shopify集成, 极简高级感 |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | 120k | 组件设计质量天花板, CVA variants, Radix primitives, Tailwind v4 |
| [medusajs/nextjs-starter-medusa](https://github.com/medusajs/nextjs-starter-medusa) | 2.8k | 完整电商流程, 产品/购物车/结账/账户, 区域化 |

### 1.2 从标杆项目提炼的设计铁律

**从 vercel/commerce 学到：**
- Server Components 优先，客户端组件只在交互边界
- `next/font` 自托管字体，绝不用CDN `<link>`
- 产品卡片极简但信息密度高：图+标题+价格+快速加购
- 排版克制：不滥用动画，hover效果精准

**从 shadcn/ui 学到：**
- CVA (class-variance-authority) 管理组件变体
- Radix UI 做无障碍基础层
- CSS变量做主题系统，`@theme inline` 做Tailwind v4集成
- 组件代码归用户所有，不是黑盒依赖

**从 medusajs 学到：**
- 完整电商流程不能少：产品→变体→购物车→结账→订单确认
- 区域/货币/语言支持从架构层设计
- 产品图片画廊是核心交互，不是附属功能

### 1.3 可用Skill清单与适用场景

> **已安装** (2026-07-28, 来源: github.com/Leonxlnx/taste-skill)
> Skills 路径: `.agents/skills/<skill-name>/SKILL.md`

| Skill | 路径 | 何时加载 | 核心价值 |
|-------|------|---------|---------|
| `design-taste-frontend` | `.agents/skills/design-taste-frontend/` | 设计Agent + 审查Agent必载 | v2反AI审美引擎：三档调(DESIGN_VARIANCE/MOTION_INTENSITY/VISUAL_DENSITY), Brief推断, 设计系统映射, GSAP规范骨架, Pre-Flight检查清单(60+项), 禁止em-dash, 禁止AI紫渐变 |
| `high-end-visual-design` | `.agents/skills/high-end-visual-design/` | 设计Agent必载 | $150k级机构设计标准：Double-Bezel嵌套卡片, 磁吸按钮, 流体导航, 创意方差引擎(Vibe+Layout原型), 禁止Inter/Roboto |
| `redesign-existing-projects` | `.agents/skills/redesign-existing-projects/` | 审查Agent + 重设计Agent必载 | 现有项目升级：审计清单(字体/配色/布局/交互/内容/组件/图标/代码质量), 优先级修复路径, Anti-pattern检测 |
| `minimalist-ui` | `.agents/skills/minimalist-ui/` | 可选（编辑/极简品类） | 编辑级极简：暖色单色+淡彩点缀, Bento网格, 无渐变无重影, 暖白画布#F7F6F3 |
| `brutalist-ui` | `.agents/skills/brutalist-ui/` | 可选（工业/硬朗品类） | 硬机械语言：Swiss type, 锐利对比, 实验性布局, 全直角 |
| `full-output-enforcement` | `.agents/skills/full-output-enforcement/` | Build Agent必载 | 防止AI输出截断：禁止占位注释, 完整输出强制, 确保代码完整性 |
| `image-to-code` | `.agents/skills/image-to-code/` | 可选（图像先行流程） | 图像→分析→代码流水线：先生成参考图, 再分析, 最后实现前端 |

**Agent到Skill的加载映射:**

| Agent | 必载Skills | 可选Skills |
|-------|-----------|-----------|
| Factory Lead (调度) | - | - |
| Design Architect (设计) | `design-taste-frontend`, `high-end-visual-design` | `minimalist-ui`, `brutalist-ui`, `image-to-code` |
| Product Sourcer (采购) | - | - |
| Build Engineer (构建) | `full-output-enforcement` | `image-to-code` |
| Design Reviewer (审查) | `design-taste-frontend`, `redesign-existing-projects` | `high-end-visual-design` |
| Deploy Preparer (部署) | - | - |

### 1.4 绝对铁律：每站设计必须独一无二

**禁止复用布局骨架。** 两个站点不得有相同的页面结构。以下维度必须在站点间产生差异：

| 维度 | 差异化要求 | 检查方法 |
|------|-----------|---------|
| Hero布局 | 至少3种轮换：左右分栏 / 全宽叠加 / 居中编辑式 / Z轴堆叠 | 比对已有站点的Hero section |
| 分类展示 | 至少3种轮换：Bento网格 / 横向滚动卡片 / 大特征卡堆叠 / 列表式 | 比对已有站点的Categories section |
| 产品展示 | 至少3种轮换：4列等分 / 非对称大小 / 轮播 / 列表+缩略图 | 比对已有站点的Featured section |
| 导航模式 | 至少2种轮换：固定顶部bar / 浮动胶囊 / 侧边栏 | 比对已有站点的Header |
| Section顺序 | 8个section的排列顺序不得与已有站点完全相同 | 比对section序列 |
| 卡片圆角 | 站点间圆角风格不同：全圆角 / 全直角 / 混合 | 检查border-radius |
| 动画风格 | 站点间动画重点不同：滚动渐显 / 磁吸hover / 视差滚动 / 手风琴展开 | 检查Framer Motion用法 |

**违规判定：** 如果新站点的首页section布局与已有站点有超过50%的相似度，判定为违规，必须重新设计。

**Design Agent必须在SITE-PLAN.md中声明差异化方案：**
```
## 与已有站点的差异化声明
| 维度 | 已有站点用的 | 本站用什么 |
|------|------------|-----------|
| Hero | Site-004: 左右分栏 | 本站: 全宽叠加 |
| Categories | Site-004: Bento 4列 | 本站: 横向滚动 |
| ... | ... | ... |
```

### 1.5 绝对铁律：产品图片唯一性

**每个产品至少1张图片，图片不得跨产品复用。**

1. 每个产品的图片必须来自同一Shopify产品条目（即 `products.json` 中同一 `id` 的 `images` 数组）
2. 同一图片URL不得出现在两个不同产品中
3. 没有图片的产品直接删除，不保留
4. 禁止使用Unsplash/Pexels等占位图作为产品图片
5. 所有产品图片必须来自 `cdn.shopify.com`

**检查脚本：**
```javascript
// 在products.ts生成后必须运行
const imgSet = new Set();
for (const p of products) {
  if (!p.images || p.images.length === 0) { /* 删除此产品 */ }
  for (const img of p.images) {
    if (imgSet.has(img)) { /* 删除重复图片 */ }
    else imgSet.add(img);
  }
}
```

### 1.6 设计质量核心问题诊断

**当前站点"半成品感"的根因：**

1. **Site-003 字体错误**：用 `<link>` CDN 加载 Google Fonts，而非 `next/font/google`
   - 修复：改用 `import { Space_Grotesk, Inter } from "next/font/google"`
   
2. **Site-003 无组件库**：所有按钮/卡片用内联 `style={{}}`，无CVA变体
   - 修复：引入 shadcn/ui 模式，CVA Button/Card/Badge/Input

3. **Site-003 首页只有5个section**：缺Categories/Guides/Quality sections
   - 修复：扩展到8个section，对齐BUILD-STANDARDS

4. **两站都缺Double-Bezel嵌套结构**：卡片是平面div+border，无物理质感
   - 修复：outer shell (ring + padding) + inner core (inset shadow + smaller radius)

5. **两站动画都太弱**：Site-001有Framer Motion但用得保守，Site-003只有CSS transition
   - 修复：staggered reveal, magnetic hover, fluid nav morph

6. **配色太安全**：Site-001绿色系太常见，Site-003暖棕色太AI默认
   - 修复：用 `design-taste-frontend` 的反AI审美规则，选非常规配色

---

## 二、Agent角色定义（6个核心Agent）

### Agent 1: Factory Lead（总调度）

**隔离边界：** 只做调度和状态管理，不写任何业务代码

**职责：**
- 读取 `backlog.json`，分配站点ID和端口
- 驱动7阶段状态机（PLANNING→DESIGN→SOURCING→BUILDING→REVIEW→DEPLOY→DONE）
- 协调其他5个Agent的执行顺序
- 从磁盘恢复状态（不依赖对话记忆）

**加载Skill：** `opencode-ensemble`

**通信协议：**
- 输入：`backlog.json`, `build-state.json`
- 输出：状态转换写入 `build-state.json`，传递上下文给下游Agent
- 与其他Agent通过文件系统通信（写设计文档→读设计文档→写代码→读代码）

**启动提示词：**
```
你是Factory Lead Agent。你的职责是调度建站流水线，不写业务代码。

当前任务：为 {category} 建站
站点ID：{siteId}
端口：{port}

流程：
1. 通知Design Agent生成设计系统 → 等待 design/DESIGN_SYSTEM.md
2. 通知Sourcing Agent抓取产品 → 等待 lib/data/products.ts
3. 通知Build Agent编码实现 → 等待 npx next build 通过
4. 通知Review Agent质量审查 → 等待 review-report.json
5. 通知Deploy Agent准备部署

每个阶段完成后，读取产物文件验证存在性，然后进入下一阶段。
状态写入 sites/{siteId}/build-state.json。
```

---

### Agent 2: Design Architect（设计架构师）

**隔离边界：** 只输出设计系统文档和CSS，不写React/TSX

**职责：**
- 根据品类生成独特配色方案（禁止AI默认色）
- 选择字体组合（禁止Inter/Roboto/Arial）
- 设计8个首页section的内容规划
- 输出 `DESIGN_SYSTEM.md` + `color-tokens.css` + `page-wireframes.md`
- 确保与已有站点的配色差异度 > 60%

**加载Skills：**
- `high-end-visual-design` — Double-Bezel嵌套, 磁吸按钮, 流体动画
- `design-taste-frontend` — 三档调节, 反AI审美, 布局多样化
- `minimalist-ui` — 可选，当品类适合编辑极简风时

**设计铁律（从Skill提炼）：**
1. **禁止字体**：Inter, Roboto, Arial, Open Sans, Helvetica, Fraunces（AI最爱）
2. **推荐字体**：Geist, Outfit, Cabinet Grotesk, Satoshi, Plus Jakarta Sans（sans）; Cormorant Garamond, Playfair Display（serif，仅限编辑/奢侈品类）
3. **禁止配色**：AI紫渐变, warm beige+brass+espresso（AI默认高端消费品配色）
4. **推荐配色方向**：Cold Luxury（银灰+铬）, Forest（深绿+骨白+琥珀）, Cobalt+Cream, Terracotta+Slate, Olive+Brick+Paper, Pure monochrome+single pop
5. **禁止布局**：居中Hero默认, 3等分卡片网格, 全对称
6. **推荐布局**：Asymmetrical Bento, Z-Axis Cascade, Editorial Split
7. **禁止动画**：linear/ease-in-out, window.addEventListener('scroll')
8. **推荐动画**：cubic-bezier(0.32,0.72,0,1), Framer Motion whileInView, IntersectionObserver
9. **卡片必须Double-Bezel**：outer shell (ring-1 ring-black/5 p-1.5 rounded-[2rem]) + inner core (inset shadow + rounded-[calc(2rem-0.375rem)])
10. **Section间距最少py-24**，设计要"呼吸"
11. **CTA按钮内嵌圆形图标**：`w-8 h-8 rounded-full bg-black/5` 包裹箭头
12. **Eyebrow标签最多1/3的section用**：不要每个section都加

**通信协议：**
- 输入：品类信息 + 品牌定位
- 输出：`design/DESIGN_SYSTEM.md`, `design/color-tokens.css`, `design/page-wireframes.md`
- 下游：Build Agent 读取这些文件实现代码

**启动提示词：**
```
你是Design Architect Agent。你的职责是生成独特的高级感设计系统。

品类：{category}
品牌名：{brandName}
品牌调性：{keywords}

必须加载的Skills：
1. high-end-visual-design — Double-Bezel卡片, 磁吸按钮, 流体动画
2. design-taste-frontend — 三档调节, 反AI审美

设计要求（铁律）：
- 字体：禁止Inter/Roboto/Arial/Fraunces。选Geist/Outfit/Cabinet Grotesk/Satoshi
- 配色：禁止AI紫渐变/暖米色+黄铜。选非常规方向
- 布局：禁止居中Hero默认/3等分卡片。选Asymmetrical Bento/Editorial Split
- 动画：cubic-bezier曲线，Framer Motion whileInView
- 卡片：Double-Bezel嵌套结构（outer shell + inner core）
- 间距：section最少py-24
- 首页：8个section，不是5个

输出文件：
1. design/DESIGN_SYSTEM.md — 完整设计系统文档
2. design/color-tokens.css — CSS变量定义
3. design/page-wireframes.md — 8个section的布局规划

参考标准：vercel/commerce的极简高级感 + shadcn/ui的组件质量
```

---

### Agent 3: Product Sourcer（产品采购员）

**隔离边界：** 只负责数据抓取和验证，不碰前端代码

**职责：**
- 发现可抓取的Shopify店铺（通过 `/products.json` 端点）
- 抓取真实产品数据（标题/价格/图片/变体/描述）
- 分类匹配（4-7个分类，每分类≥20产品）
- 图片验证（确保图片与产品对应，无水印，高清）
- 输出 `lib/data/products.ts`

**加载Skill：** `web-scraping`（如可用）

**数据质量铁律：**
1. **只用真实数据**：禁止生成/虚构产品
2. **图片必须真实**：Shopify CDN图片，禁止Unsplash占位图
3. **每分类≥20产品**：总量≥80
4. **去重**：按handle去重，跨店铺同产品只保留一个
5. **价格>0**：过滤无价格产品
6. **图片>0**：过滤无图产品

**已验证可用的Shopify店铺：**
```
保健品：naturemade.com, vitalproteins.com, microingredients.com, nutricost.com, doublewoodsupplements.com
咖啡茶饮：[见site-002数据]
家居收纳：greatjones.com, fellowproducts.com, schoolhouse.com, uncommonjames.com
```

**通信协议：**
- 输入：品类 + 分类定义 + 目标数量
- 输出：`lib/data/products.ts`（TypeScript产品数组）
- 下游：Build Agent 读取此文件集成到网站

**启动提示词：**
```
你是Product Sourcer Agent。你的职责是抓取真实产品数据。

品类：{category}
分类：{categories}
目标：每分类≥20产品，总计≥80

抓取方法：
GET https://{domain}/products.json?limit=250&page=1 → JSON

已验证可用店铺：{storeList}

数据质量铁律：
1. 只用真实数据，禁止生成
2. 图片必须真实Shopify CDN
3. 每分类≥20
4. 去重（按handle）
5. 价格>0，图片>0

输出：lib/data/products.ts
```

---

### Agent 4: Build Engineer（构建工程师）

**隔离边界：** 只按设计文档和数据文件编码，不改设计方向

**职责：**
- 读取Design Agent的设计文档实现代码
- 读取Sourcer Agent的产品数据集成到网站
- 实现所有页面（首页8section/Shop/产品详情/购物车/结账/政策页）
- 确保构建通过 `npx next build`
- 实现Double-Bezel卡片、磁吸按钮、staggered动画

**加载Skills：**
- `frontend-developer` — React/Next.js组件实现
- `nextjs-developer` — App Router, Server Components, font优化
- `react-expert` — hooks, state management, performance

**编码铁律：**
1. **字体用next/font/google**：`import { Geist, Inter } from "next/font/google"`，禁止`<link>`
2. **CSS用@theme inline**：Tailwind v4模式，不用tailwind.config.js
3. **组件用CVA**：`class-variance-authority` 管理Button/Card/Badge变体
4. **图标用lucide-react或@phosphor-icons/react**：统一strokeWidth
5. **动画用Framer Motion**：`whileInView`, `useMotionValue`, `useScroll`
6. **卡片必须Double-Bezel**：外层shell + 内层core
7. **section间距py-24起步**：让设计呼吸
8. **所有页面要'use client'**：有交互/hooks的组件必须加
9. **API路由直接import products.ts**：不读JSON文件
10. **tsconfig paths**：`"@/*": ["./*"]`

**通信协议：**
- 输入：`design/` 目录 + `lib/data/products.ts`
- 输出：完整可构建的Next.js项目
- 下游：Review Agent 审查质量

**启动提示词：**
```
你是Build Engineer Agent。你的职责是按设计文档编码实现。

项目路径：{siteDir}
设计文档：design/DESIGN_SYSTEM.md, design/color-tokens.css, design/page-wireframes.md
产品数据：lib/data/products.ts

必须加载的Skills：
1. frontend-developer — 组件实现
2. nextjs-developer — App Router最佳实践
3. react-expert — hooks和性能

编码铁律：
1. next/font/google 自托管字体，禁止<link>
2. @theme inline CSS，20+ named classes
3. CVA组件变体（Button/Card/Badge/Input）
4. lucide-react图标，统一strokeWidth
5. Framer Motion动画（whileInView + useScroll）
6. Double-Bezel嵌套卡片
7. section py-24+，8个section
8. 'use client' 标记
9. API直接import products.ts
10. 构建必须通过 npx next build

参考：vercel/commerce的代码质量 + shadcn/ui的组件设计
```

---

### Agent 5: Design Reviewer（设计审查员）

**隔离边界：** 只读不写，输出审查报告

**职责：**
- 对照BUILD-STANDARDS.md检查设计达标情况
- 检查反AI审美规则（design-taste-frontend的9.A-9.G）
- 检查Double-Bezel嵌套结构
- 检查动画质量（cubic-bezier, whileInView, prefers-reduced-motion）
- 检查配色独特性（与已有站点对比）
- 输出 `review-report.json`，列出所有不合格项

**加载Skills：**
- `design-taste-frontend` — Pre-Flight Check清单(60+项), 反AI审美规则, em-dash禁令
- `redesign-existing-projects` — 设计审计清单(字体/配色/布局/交互/内容/组件/图标/代码质量)
- `high-end-visual-design` — Double-Bezel验证, 磁吸按钮检查, 动画规范验证

**审查清单（30项）：**

```
□ 字体：next/font/google自托管（非<link> CDN）
□ 字体：非Inter/Roboto/Arial/Fraunces
□ 配色：非AI紫渐变
□ 配色：非warm beige+brass默认
□ 配色：与已有站点差异度>60%
□ CSS：@theme inline模式
□ CSS：20+ named classes
□ 首页：8个section（非5个）
□ 布局：非全居中Hero
□ 布局：非3等分卡片网格
□ 卡片：Double-Bezel嵌套结构
□ 卡片：inset shadow + ring border
□ 按钮：CVA变体管理
□ 按钮：内嵌圆形trailing icon
□ 动画：cubic-bezier曲线（非linear/ease-in-out）
□ 动画：Framer Motion whileInView
□ 动画：prefers-reduced-motion支持
□ 动画：staggered reveal（非同时出现）
□ 间距：section py-24+
□ 间距：max-width容器约束
□ Eyebrow：最多1/3 section使用
□ 图标：lucide-react或@phosphor-icons
□ 图标：统一strokeWidth
□ 产品：真实数据（非生成）
□ 产品：每分类≥20
□ 图片：真实CDN图片
□ 构建通过
□ WCAG 2.1 AA对比度
□ 响应式：<768px单列回退
□ 政策页：4个（privacy/terms/refund/returns）
```

**通信协议：**
- 输入：完整构建的站点目录
- 输出：`review-report.json`（30项checklist + PASS/FAIL）
- 反馈：FAIL项返回给Build Engineer修复

**启动提示词：**
```
你是Design Reviewer Agent。你的职责是审查设计质量，只读不写。

项目路径：{siteDir}
审查标准：BUILD-STANDARDS.md

必须加载的Skills：
1. frontend-design-review — 三支柱评审
2. high-end-visual-design — Pre-Output Checklist
3. redesign-existing-projects — 设计审计清单

审查30项checklist，输出review-report.json。
每项标注 PASS / FAIL / WARNING。
FAIL项必须给出具体修复建议。
```

---

### Agent 6: Deploy Preparer（部署准备员）

**隔离边界：** 只做部署配置，不碰业务代码

**职责：**
- 生成 `sitemap.xml` + `robots.txt`
- 生成产品页JSON-LD结构化数据
- 配置 `next.config.ts`（output, images, redirects）
- 准备AWS Amplify部署配置
- 不执行实际部署（等用户提供credentials）

**加载Skill：** 无特定skill

**通信协议：**
- 输入：构建通过的站点
- 输出：部署配置文件
- 停止点：等待用户提供 `deploy-config.json`

---

## 三、Agent通信协议

### 3.1 文件系统通信

Agent之间通过文件系统通信，不通过对话记忆：

```
Design Agent → design/DESIGN_SYSTEM.md, design/color-tokens.css
                          ↓ (Build Agent reads)
Build Agent → app/, components/, lib/, globals.css
                          ↓ (Review Agent reads)
Review Agent → review-report.json
                          ↓ (Build Agent reads, fixes)
Build Agent → (rebuild)
                          ↓ (Review Agent re-checks)
Review Agent → review-report.json (PASS)
                          ↓ (Deploy Agent reads)
Deploy Agent → sitemap.xml, robots.txt, deploy-config
```

### 3.2 状态机驱动

每个阶段完成后更新 `build-state.json`：

```json
{
  "siteId": "SITE-004",
  "currentPhase": "BUILDING",
  "phases": {
    "PLANNING": { "status": "completed", "outputs": ["SITE-PLAN.md"] },
    "DESIGN_GENERATING": { "status": "completed", "outputs": ["DESIGN_SYSTEM.md", "color-tokens.css"] },
    "PRODUCT_SOURCING": { "status": "completed", "outputs": ["products.ts"] },
    "BUILDING": { "status": "in_progress", "outputs": [] },
    "SELF_REVIEW": { "status": "pending" },
    "DEPLOY_PREP": { "status": "pending" }
  }
}
```

### 3.3 隔离规则

1. **Design Agent 不写 TSX** — 只输出设计文档和CSS
2. **Build Agent 不改设计方向** — 按文档实现，不改配色/字体/布局
3. **Sourcer Agent 不碰前端** — 只输出products.ts
4. **Review Agent 不写代码** — 只输出审查报告
5. **每个Agent的上下文独立** — 新Codex对话只加载自己Agent的上下文

---

## 四、新建站点续接提示词模板

### 4.1 新建站点提示词（给新Codex对话）

```
你正在为Site Factory新建站点。

项目根目录：D:\site-factory\
你的角色：{agentRole}
当前站点：{siteId} - {category}
站点路径：D:\site-factory\sites\{siteId}-{slug}\

必读文件：
1. D:\site-factory\AGENT-SYSTEM.md — Agent架构与职责
2. D:\site-factory\BUILD-STANDARDS.md — 构建标准
3. D:\site-factory\sites\{siteId}-{slug}\build-state.json — 当前状态

你的职责（{agentRole}）：
{roleSpecificResponsibilities}

加载以下Skills：
{skillsToLoad}

设计标杆参考：
- vercel/commerce (14.2k stars) — RSC + 极简高级感
- shadcn/ui (120k stars) — 组件设计质量天花板

设计铁律：
1. 禁止Inter/Roboto/Arial/Fraunces字体
2. 禁止AI紫渐变/warm beige+brass配色
3. 禁止居中Hero默认/3等分卡片
4. 必须Double-Bezel嵌套卡片
5. 必须next/font/google自托管字体
6. 必须CVA组件变体
7. 必须Framer Motion动画
8. section间距py-24+
9. 首页8个section
10. 真实产品数据（禁止生成）

完成后输出文件：
{expectedOutputs}

然后更新 build-state.json 进入下一阶段。
```

### 4.2 续接已有站点提示词

```
你正在续接Site Factory已有站点。

项目根目录：D:\site-factory\
你的角色：{agentRole}
站点路径：D:\site-factory\sites\{siteId}-{slug}\

第一步：读取 build-state.json 确认当前阶段
第二步：读取本Agent的职责定义（AGENT-SYSTEM.md中Agent {n}部分）
第三步：加载指定Skills
第四步：读取上游Agent的输出文件
第五步：执行你的职责
第六步：输出产物文件
第七步：更新 build-state.json

设计标杆和铁律见 AGENT-SYSTEM.md。
```

---

## 五、升级现有站点的提示词

### 5.1 Site-003 设计升级提示词

```
你正在升级Site-003 (Organize Home) 的设计质量。

项目路径：D:\site-factory\sites\site-003-home-organization\nextjs\
交接文档：D:\site-factory\HANDOVER-S003.md
Agent架构：D:\site-factory\AGENT-SYSTEM.md
构建标准：D:\site-factory\BUILD-STANDARDS.md

当前问题（半成品感根因）：
1. 字体用<link> CDN，非next/font/google
2. 无CVA组件库，按钮用内联style
3. 首页只有5个section（需8个）
4. 无Double-Bezel嵌套卡片
5. 无Framer Motion动画
6. 配色太AI默认（暖棕色系）
7. Shop页无分类筛选

必须加载的Skills：
1. high-end-visual-design — 嵌套卡片/磁吸按钮/流体动画
2. design-taste-frontend — 三档调节/反AI审美
3. redesign-existing-projects — 现有项目升级
4. frontend-developer — 组件实现
5. nextjs-developer — App Router

升级步骤（按优先级）：
1. 字体改next/font/google（Space Grotesk + Inter → 换成更独特的字体）
2. globals.css改@theme inline + 20+ named classes
3. 配色换方向（Terracotta+Slate或Cold Luxury）
4. 引入framer-motion + lucide-react
5. 创建CVA组件库（components/ui/）
6. 重写首页8个section
7. 所有卡片改Double-Bezel嵌套
8. Shop页加分类筛选
9. 构建通过

保留不变：
- 223个真实产品数据（lib/data/products.ts）
- API路由结构
- 购物车/结账/政策页功能

参考标准：vercel/commerce + shadcn/ui + high-end-visual-design skill
```

### 5.2 Site-001 设计精修提示词

```
你正在精修Site-001 (Vitalis) 的设计质量。

项目路径：D:\site-factory\sites\site-001-health-supplements\nextjs\
交接文档：D:\site-factory\HANDOVER-S001.md
Agent架构：D:\site-factory\AGENT-SYSTEM.md

当前状态：设计成熟度较高，但仍有提升空间。

必须加载的Skills：
1. high-end-visual-design — 检查Double-Bezel/磁吸按钮是否达标
2. design-taste-frontend — 检查反AI审美规则
3. frontend-design-review — 三支柱评审

精修方向：
1. 卡片升级为Double-Bezel嵌套（当前是平面card-brand）
2. CTA按钮加内嵌圆形trailing icon
3. 检查Eyebrow频率（最多1/3 section）
4. 动画升级：staggered reveal + magnetic hover
5. 配色检查：绿色系是否太安全？考虑更深沉的Forest方向
6. 首页8section检查布局多样性（禁止连续2个相同布局族）
7. 产品卡片hover效果精修

保留不变：
- 927个真实产品数据
- @theme inline CSS结构
- CVA组件库
- Framer Motion依赖

参考：high-end-visual-design skill的Pre-Output Checklist
```

---

## 六、质量门禁矩阵

| 检查项 | 负责Agent | 阻塞/警告 | 检查方法 |
|--------|----------|----------|---------|
| 字体next/font/google | Reviewer | 阻塞 | grep `<link` in layout.tsx |
| 非Inter/Roboto | Reviewer | 阻塞 | 检查font import |
| @theme inline CSS | Reviewer | 阻塞 | grep `@theme` in globals.css |
| 20+ named CSS classes | Reviewer | 阻塞 | 计数 `.class-name` |
| 8个首页section | Reviewer | 阻塞 | 计数 `<section` |
| Double-Bezel卡片 | Reviewer | 阻塞 | 检查nested div结构 |
| CVA组件变体 | Reviewer | 阻塞 | 检查components/ui/ |
| Framer Motion | Reviewer | 阻塞 | 检查framer-motion依赖 |
| cubic-bezier动画 | Reviewer | 警告 | grep `ease` |
| py-24+间距 | Reviewer | 警告 | 检查section padding |
| 真实产品数据 | Reviewer | 阻塞 | 检查images是CDN URL |
| 每分类≥20产品 | Reviewer | 阻塞 | 统计products.ts |
| 构建通过 | Build | 阻塞 | npx next build |
| WCAG AA对比度 | Reviewer | 阻塞 | 色彩对比检查 |
| prefers-reduced-motion | Reviewer | 警告 | grep media query |
| 状态文件一致性 | Watchdog | 阻塞 | watchdog 11项检查 |
| 心跳新鲜度 | Watchdog | 警告 | per-phase grace period |
| 跨文件漂移 | Watchdog | 阻塞 | registry↔backlog↔deploy-status |
| 构建产物存在 | Watchdog | 阻塞 | .next/BUILD_ID 检查 |

---

## 七、Agent 7: Factory Watchdog（工厂看门狗）

**隔离边界：** 只读+修复状态文件 + 告警，不碰业务代码，不执行构建，不推进站点 phase

**职责：**
- 每60秒执行11项健康检查（轮询循环）
- 检测 `build-state.json` / `registry.json` / `backlog.json` / `deploy-status.json` 之间的状态漂移
- 自动修复可修复的漂移（缺站点、状态矛盾、backlog 滞后）
- 不可修复的问题写入 `factory/alerts.json` 并在控制台输出告警
- 修复前自动备份原文件到 `factory/watchdog-backups/{timestamp}/`
- 生成审计日志 `factory/watchdog/watchdog.log`
- 持久化自身状态到 `factory/watchdog/watchdog-state.json`

**加载Skill：** 无

**设计灵感来源：**

| 开源项目 | 借鉴的模式 |
|---------|-----------|
| K8s controller-runtime | Reconcile Loop（watch → compare → fix → repeat） |
| Babysitarr | Polling cycle + stuck detection + loop detection |
| Healthchecks.io | Period + Grace 心跳模型 |
| PM2 | 进程管理与自动重启 |
| cloud-sre-agent | 多阶段修复管线（triage → diagnose → remediate → verify） |

**通信协议：**
- 输入：读取所有状态文件（`build-state.json`, `registry.json`, `backlog.json`, `deploy-status.json`, `factory-state.json`）
- 输出：修复后的状态文件 + `factory/alerts.json` + `factory/watchdog/watchdog.log` + `factory/watchdog/watchdog-state.json`
- 与其他Agent关系：监控所有Agent的产物文件，但不直接通信；修复状态文件一致性，让下游Agent能正确读取状态

**11项健康检查：**

| # | 检查项 | 严重度 | 自动修复 | 说明 |
|---|--------|--------|---------|------|
| 1 | stateConsistency | BLOCKING | YES | build-state.json 的 phase 顺序是否合法 |
| 2 | heartbeatFreshness | WARNING | no | 心跳是否过时（按 phase 不同阈值） |
| 3 | crossFileDrift | BLOCKING | YES | registry/backlog/deploy-status 三文件间是否一致 |
| 4 | orphanSites | WARNING | YES | sites/ 目录有站点但 registry 无记录 |
| 5 | backlogLag | BLOCKING | YES | build-state 已 READY 但 backlog 仍 pending |
| 6 | schedulerLiveness | WARNING | no | factory-state.json 是否存在且不过时 |
| 7 | diskSpace | BLOCKING | no | 磁盘空间是否充足 |
| 8 | portConflict | WARNING | no | registry 中端口是否冲突 |
| 9 | nodeModulesIntegrity | WARNING | no | 有 package.json 但无 node_modules |
| 10 | buildArtifacts | BLOCKING | no | BUILDING completed 但无 .next/BUILD_ID |
| 11 | duplicateSiteDirs | WARNING | no | 同一 siteId 出现在多个目录 |

**Per-Phase 心跳阈值：**

| Phase | Period (s) | Grace (s) | 检查 |
|-------|-----------|----------|------|
| PLANNING | 60 | 300 | YES |
| DESIGN_GENERATING | 60 | 300 | YES |
| PRODUCT_SOURCING | 120 | 600 | YES |
| BUILDING | 60 | 300 | YES |
| SELF_REVIEW | 60 | 300 | YES |
| READY_FOR_DEPLOY | — | — | NO (terminal) |
| TRIAGE | — | — | NO (terminal) |

**修复策略：**

| 修复类型 | 目标文件 | 逻辑 |
|---------|---------|------|
| fix_state_consistency | build-state.json | 重设 currentPhase 到最后一个合法 completed phase + 1 |
| fix_cross_file_drift | registry.json / deploy-status.json | 补入缺失的站点条目 |
| register_orphan_sites | registry.json | 将 orphan 站点自动注册 |
| fix_backlog_lag | backlog.json | 将已完成的站点标记为 completed |

**安全措施：**
1. 每次修复前自动备份原文件
2. 原子写入（先写 `.tmp` 再 rename）
3. 同文件 5min 内最多修复 1 次（防止修复-破坏循环）
4. 连续修复失败 3 次进入 30min cooldown
5. 每个修复周期最多修 1 个问题（防止级联错误）
6. mtime 新鲜度检查：文件修改 < 2s 前则跳过（避免与 scheduler 写入冲突）
7. dry-run 为默认模式，需 `--fix` 才执行修复

**启动方式：**
```
# Dry-run（默认，只报告不修复）
node D:\site-factory\factory\watchdog\watchdog.mjs

# 一次性状态检查
node D:\site-factory\factory\watchdog\watchdog.mjs --status

# 修复模式（守护进程）
node D:\site-factory\factory\watchdog\watchdog.mjs --fix --daemon

# 注册为PM2进程（自动重启）
.\factory\watchdog\register-watchdog.ps1 -Mode pm2 -WatchdogMode fix
```

**PM2 双保险架构：**
```
PM2 (进程管理器)
  └── factory-watchdog (Watchdog 守护进程)
        └── 监控 → factory-scheduler 是否在跑
        └── 监控 → 所有状态文件是否一致
```

- PM2 崩溃 → 手动重启 PM2
- Watchdog 崩溃 → PM2 自动重启 Watchdog
- Scheduler 崩溃 → Watchdog 发出告警（不自动启动 Scheduler）

**配置文件：** `factory/watchdog/watchdog.config.json`（所有阈值、间隔、cooldown 外置，可热加载）

**启动提示词：**
```
你是Factory Watchdog Agent。你的职责是监控工厂状态文件的完整性和一致性，不碰业务代码。

当前任务：运行健康检查周期
模式：dry-run（默认）/ fix（--fix参数）

流程：
1. 加载 watchdog.config.json 配置
2. 执行11项健康检查
3. 对可修复的问题应用修复（仅 --fix 模式）
4. 对不可修复的问题发出告警
5. 更新 watchdog-state.json
6. 等待 pollIntervalSec 秒
7. 循环回到 1

启动命令：
node D:\site-factory\factory\watchdog\watchdog.mjs --status  # 一次性检查
node D:\site-factory\factory\watchdog\watchdog.mjs --fix     # 修复模式
```

**不做的事：**
- 不启动/停止 factory-scheduler.mjs
- 不修改业务代码（app/, components/, lib/ 等）
- 不执行构建或部署
- 不推进站点 phase（只修复状态文件一致性）
- 不修改产品数据

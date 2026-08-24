# Phase 02: Design Review（设计评审门禁）

版本：3.0.0
前置条件：PLANNING 完成（requirements + page diagram 确认）
阻塞规则：设计未通过 USER_REVIEW 前，禁止进入 BUILDING

## 1. 目标

在写任何代码之前，先让用户确认整体设计方向，避免"做完了才发现设计差"。

## 2. 产物清单

Agent 必须产出以下 4 个文件，缺一不可：

### 2.1 DESIGN_SYSTEM.md（设计系统文档）

必须包含：

| 项目 | 必填 | 说明 |
|------|------|------|
| 设计方向一句话 | ✅ | 用 1 句话描述品牌调性（如 "Warm outdoor explorer with earthy tones"） |
| 色板（Color Palette） | ✅ | 至少 5 色：Background / Surface / Primary / Accent / Text；每个色给出 hex + 用途说明 |
| 字体组合（Typography） | ✅ | Display 字体 + Body/UI 字体；给出 Google Fonts 或 self-hosted 链接 |
| 间距与圆角（Spacing & Radius） | ✅ | 基准间距单位、圆角风格（sharp / rounded / pill） |
| 布局模式（Layout Pattern） | ✅ | 首页 / 列表页 / 详情页的布局骨架描述 |
| 组件风格（Component Style） | ✅ | 按钮、卡片、导航、页脚的视觉规则 |
| 动效规则（Motion） | ✅ | 是否有动画、动画类型、是否尊重 prefers-reduced-motion |
| 差异化声明 | ✅ | 必须说明与同品类其他站点的 3 个以上视觉差异点 |

### 2.2 style-screenshot-spec.md（截图验收规格）

列出必须截图验收的关键区域：
- 首屏（Desktop 1440x900 + Mobile 390x844）
- 商品列表网格
- 单商品详情页
- 购物车
- 页脚（含支付标识）

### 2.3 color-tokens.css（CSS 变量初稿）

```css
:root {
  --color-bg: #xxxxxx;
  --color-surface: #xxxxxx;
  --color-primary: #xxxxxx;
  --color-accent: #xxxxxx;
  --color-text: #xxxxxx;
  --font-display: 'xxx', serif;
  --font-body: 'xxx', sans-serif;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
}
```

### 2.4 page-wireframes.md（页面线框）

用文字或 ASCII 描述每个页面的布局结构（不需要设计稿，但要明确区域划分）。

## 3. 评审流程

```
PLANNING 完成
    ↓
Agent 生成 4 个设计产物
    ↓
USER_REVIEW（设计评审）
    ↓
  ┌─ 通过 → 进入 BUILDING
  └─ 打回 → Agent 修改设计 → 再次提交（最多 2 轮）
```

## 4. 差异化强制规则

为防止所有网站看起来一样，以下维度必须在站点间产生差异：

| 维度 | 差异化手段 |
|------|-----------|
| 色板 | 品类决定色系（户外=大地色、珠宝=金属暖色、宠物=活泼暖色、厨具=清新冷色） |
| 字体 | Display 字体至少 3 种轮换（serif / sans-serif / display） |
| 布局 | 首页至少 2 种布局模式（hero-centric / grid-showcase / editorial-scroll） |
| 导航 | 至少 2 种导航模式（top-bar / hamburger / sidebar） |
| 卡片 | 商品卡片至少 2 种样式（standard / editorial / minimal） |
| 间距 | 不同品类使用不同间距密度（紧凑 / 标准 / 宽松） |

## 5. 门禁检查清单

Agent 提交设计评审时，Controller 必须验证：

- [ ] DESIGN_SYSTEM.md 存在且包含全部必填项
- [ ] 色板 5 色齐全且 hex 合法
- [ ] 字体组合有效（Google Fonts 可访问或已 self-hosted）
- [ ] 差异化声明包含 3+ 个差异点
- [ ] color-tokens.css 变量名与 DESIGN_SYSTEM.md 一致
- [ ] page-wireframes.md 覆盖所有关键页面
- [ ] 与 registry 中已有站点的色板对比，无高度重复（相似度 < 60%）

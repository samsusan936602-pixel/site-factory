# DESIGN_SYSTEM.md — [站点名称]

## 1. 设计方向

> [用 1 句话描述品牌调性]

## 2. 色板（Color Palette）

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-bg` | # | 页面背景 |
| `--color-surface` | # | 卡片/区块背景 |
| `--color-primary` | # | 主按钮/品牌色 |
| `--color-accent` | # | 强调/促销/徽章 |
| `--color-text` | # | 正文文字 |
| `--color-text-muted` | # | 辅助文字 |
| `--color-border` | # | 边框/分割线 |

## 3. 字体组合（Typography）

| 用途 | 字体 | 来源 | 备注 |
|------|------|------|------|
| Display / 标题 | | Google Fonts / Self-hosted | |
| Body / 正文 | | Google Fonts / Self-hosted | |
| UI / 按钮/标签 | | 同 Body 或独立 | |

## 4. 间距与圆角（Spacing & Radius）

- 基准间距单位：[4px / 8px]
- 圆角风格：[sharp / rounded / pill]
- `--radius-sm`: [x]px
- `--radius-md`: [x]px
- `--radius-lg`: [x]px

## 5. 布局模式（Layout Pattern）

### 首页
- Hero 区域：[描述]
- 商品展示：[grid / carousel / editorial]
- 分类入口：[描述]

### 列表页（PLP）
- 筛选栏位置：[顶部 / 左侧]
- 商品网格：[n 列 responsive]
- 排序方式：[描述]

### 详情页（PDP）
- 图片展示：[gallery / stack / zoom]
- 商品信息布局：[描述]
- 加购区：[描述]

## 6. 组件风格（Component Style）

### 按钮
- 高度：[x]px
- 圆角：[描述]
- 字重：[描述]
- 悬停效果：[描述]

### 商品卡片
- 图片比例：[1:1 / 4:3 / 3:4]
- 信息层级：[描述]
- 悬停效果：[描述]

### 导航
- 模式：[top-bar / hamburger / sidebar]
- 背景：[描述]
- 滚动行为：[描述]

### 页脚
- 布局：[描述]
- 支付标识：[必须含 Visa / Mastercard / AmEx / PayPal / Apple Pay]

## 7. 动效规则（Motion）

- 是否启用动画：[yes / no]
- 动画类型：[crossfade / slide / scale / none]
- 持续时间范围：[x-ms ~ y-ms]
- 尊重 prefers-reduced-motion：[yes / no]

## 8. 差异化声明

本站点与同品类其他站点的视觉差异：

1. [差异点 1]
2. [差异点 2]
3. [差异点 3]

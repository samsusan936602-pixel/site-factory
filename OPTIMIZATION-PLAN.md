# Site Factory 优化方案

> **历史方案。** 当前按 [FACTORY-RETROSPECTIVE-v11.md](./FACTORY-RETROSPECTIVE-v11.md) 的 P0/P1/P2 工程清单及 [BUILD-STANDARDS.md](./BUILD-STANDARDS.md) 执行。下方组件库、自动生成描述、部署平台和工时估计均不是本轮已确认或已实现状态。

## 一、UI/UX 升级（参考 YourNextStore + shadcn/ui）

### 1. 引入 shadcn/ui 组件库
- 替换自定义CSS组件为 shadcn/ui
- 获得专业级 Button, Card, Dialog, Sheet 等组件
- 支持暗色模式

### 2. 动画升级
- 引入 Framer Motion 替代简单 CSS transition
- 页面切换动画
- 产品卡片 hover 效果
- 滚动视差效果

### 3. 字体优化
- 使用 next/font 自动优化 Google Fonts
- Playfair Display + Inter 组合（保持）

## 二、多Agent架构优化（参考 AgentSite + factory）

### 现有Agent
- source-discovery: 发现数据源
- auto-design: 设计系统
- product-pipeline: 产品抓取

### 新增Agent
1. **design-reviewer** - 审查设计质量
2. **content-writer** - 生成产品描述
3. **seo-optimizer** - SEO优化
4. **quality-assurance** - 质量保证

### 流水线改进
```
Source Discovery → Product Pipeline → Design System → Build → Review → Deploy
                                         ↓
                                    Design Reviewer
                                         ↓
                                    Content Writer
                                         ↓
                                    SEO Optimizer
```

## 三、产品数据增强

### 1. 改进抓取策略
- 使用 shopscout SDK 替代手动解析
- 支持分页抓取
- 图片本地化存储

### 2. 产品信息丰富
- AI生成产品描述
- SEO优化标题和meta
- 结构化数据 (JSON-LD)

## 四、部署流程

### 1. Vercel集成
- 自动环境变量配置
- 预览部署
- 域名绑定

### 2. CI/CD
- GitHub Actions
- 自动测试
- 自动部署

## 五、实施优先级

| 阶段 | 任务 | 时间 |
|------|------|------|
| P0 | 修复产品页对齐问题 | 1小时 |
| P1 | 引入 shadcn/ui | 4小时 |
| P1 | 添加 Framer Motion | 2小时 |
| P2 | 优化多Agent协作 | 8小时 |
| P3 | 部署流程自动化 | 4小时 |

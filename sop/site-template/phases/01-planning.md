# Phase 01: Planning（规划阶段）

版本：3.0.0
前置条件：backlog.yaml 中存在 status=pending 的条目
后继阶段：DESIGN_REVIEW（02）

## 1. 目标

在动手之前确认：这个站点要卖什么、卖给谁、核心品类是什么、需要多少商品。

## 2. 产物清单

Agent 必须产出以下文件，缺一不可：

### 2.1 requirements.md（需求文档）

必须包含：

| 项目 | 必填 | 说明 |
|------|------|------|
| 品类定义 | ✅ | 从 backlog 条目提取 category + keywords |
| 目标客群 | ✅ | 一句话描述（如 "DIY 家庭酿酒爱好者，25-45 岁"） |
| 商品数量目标 | ✅ | 品类 ≥20，站点 ≥80 |
| 价格带 | ✅ | 从源站抓取数据推断 min/max/avg |
| 竞品参考 | ✅ | 列出 2-3 个参考站点的设计/选品思路（仅参考，不抄袭） |
| 合规要求 | ✅ | 美国电商：7天退货、隐私政策、退款政策、服务条款 |

### 2.2 page-diagram.md（页面结构图）

用文字/ASCII 描述站点导航结构与页面树：

```
首页 (/)
├── 商品列表 (/products, /c/{category})
├── 商品详情 (/products/{slug})
├── 购物车 (/cart)
├── 结算 (/checkout)
└── 政策页 (/policies/returns, /policies/privacy, /policies/refund, /policies/terms)
```

### 2.3 categories.json（分类定义）

```json
{
  "categories": [
    { "id": "cat-1", "name": "All Products", "slug": "all" },
    { "id": "cat-2", "name": "Bestsellers", "slug": "bestsellers" }
  ]
}
```

### 2.4 source-config.json（抓取源配置）

```json
{
  "siteId": "SITE-001",
  "category": "health-supplements",
  "keywords": ["vitamins", "supplements", "collagen"],
  "minProducts": 20,
  "targetProducts": 80,
  "sources": [
    { "type": "shopify", "url": "https://example.myshopify.com" }
  ]
}
```

## 3. 规划流程

```
backlog 条目 (pending)
    ↓
Agent 读取 keywords + category
    ↓
生成 requirements.md / page-diagram.md / categories.json / source-config.json
    ↓
标记 backlog 条目 status=in_progress
    ↓
进入 DESIGN_REVIEW（02）
```

## 4. 门禁检查清单

- [ ] requirements.md 存在且包含全部必填项
- [ ] 品类关键词 ≥3 个
- [ ] 商品数量目标符合规范（品类≥20，站点≥80）
- [ ] categories.json 合法 JSON
- [ ] source-config.json 合法 JSON 且包含 minProducts/targetProducts
- [ ] 合规要求已列出（4 项政策）

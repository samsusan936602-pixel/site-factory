# Product Pipeline

可执行商品管线，用于抓取、筛选和标准化商品数据，支持 7×24 自动建站。

## 质量门禁
- 图片必须高清且无水印（当前实现：URL/文件名水印词过滤 + 主体得分 + 最小分辨率）。
- 图片主体突出优先：拒绝水印提示明显或分辨率/主体得分不足的素材。
- 商品字段优先完整：SKU/变体/规格/材质/价格/库存状态（可得时）。

## 使用方式
```bash
cd D:\site-factory\services\product-pipeline
npm install

# dry-run（只分析不落图）
node cli.mjs --source fixtures/sample-source.json --out out/demo-dry --dry-run

# 实际落图
node cli.mjs --source fixtures/sample-source.json --out out/demo-live
```

## 输入格式
- JSON source，包含 `site` 与 `sources`。
- 每个 source 可含 `urls` 列表，CLI 会抓取页面并提取 JSON-LD/Product 结构化数据。

## 输出
- `products.json`：标准化商品列表。
- `pipeline-report.json`：执行报告（通过/失败/失败原因）。
- `images/<slug>/`：筛选通过的高清图片（webp/jpg）。

## 设计依据
- 复用现有项目经验：web6 高清图门禁、web8 结构化抓取、web9 字段标准化。
- 以“可抓即上”策略为核心，授权仅作为 optional metadata，不阻塞上架。

# Product Pipeline v2 — 运营规格

## 站点级要求
- 每个独立站点不少于 **80 件**商品
- 商品覆盖站点所有公开分类

## 品类级要求
- 每个品类不少于 **20 件**商品
- 品类分类在站点初始化时定义（categories.json）

## 商品资料要求
- SKU
- 变量（颜色/尺寸/材质等可选项）
- 规格（重量/尺寸/品牌等）
- 材质
- 价格（USD）
- 库存状态（如可得）
- 高清无水印图片（≥800px 短边）
- 主图 + 多角度图（≥1张，最多5张/产品）

## 图片门禁 (v2 — 修复图片复用问题)

### 基础质量门禁
- 无水印关键词（URL/文件名不含 watermark/shutterstock/getty/unsplash/pexels/pixabay 等）
- 最小分辨率 800x800
- 主体得分 ≥0.45（基于颜色统计启发式）
- 宽高比 0.5~2.0（非横幅/非竖幅）
- 格式：jpg/png/webp

### 去重门禁 (NEW)
- 每张图片计算 perceptual hash（16×16 灰度 → md5）
- **全局去重**：hash 相同的图片只能分配给一个产品
- 同一产品内也去重（不同 URL 但相同内容的图片）

### 产品匹配门禁 (NEW)
- 主图文件名必须包含至少1个产品标题中的关键词（>2字符）
- 通用图片（banner/hero/logo/placeholder/header/footer/slider 等）**禁止用作产品图**
- 如果文件名不匹配产品名且被标记为 generic，该图片跳过
- 如果一个产品没有通过匹配检查的图片，尝试下一个候选图

### 级联选择逻辑
```
对每个产品，按顺序检查最多10张候选图片：
1. fetch 图片 → sharp 检查分辨率/宽高比/主体分
2. 检查 watermark hint → reject
3. 检查 generic hint (filename patterns) → reject
4. 检查 aspect ratio (0.5~2.0) → reject
5. 计算 perceptual hash → 检查全局去重 → reject if duplicate
6. 检查文件名-产品名匹配 → reject if generic and no match
7. 通过所有检查 → approved
8. 如果 approved < 1张 → 跳过该产品，不入库
```

## 授权策略
- **免授权直抓**：不把授权作为上架前置条件
- 授权信息仅作为 optional metadata
- 可抓即上，运营可用性优先

## 输出格式
- `data/products.json`：标准化商品列表
- `public/images/products/<slug>/`：高清图片（main.webp + gallery-1.webp...）
- `pipeline-report.json`：执行报告（含去重统计）

## 执行报告新增字段
```json
{
  "stats": {
    "total": 120,
    "passed": 85,
    "failed": 35,
    "duplicateImagesRejected": 22,
    "genericImagesRejected": 15
  }
}
```

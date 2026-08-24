# Product Pipeline Requirements（运营优先）

## Target
把抓取到的产品资料直接转化为可上架内容，并以“质量可用、速度优先”为原则。

## Mandatory outputs
1. Images
   - 无水印
   - 高清
   - 主体突出，避免干扰元素
   - 主图 + 多角度图（若可得）
2. Data fields
   - SKU
   - 变量（颜色/尺寸/材质等可选项）
   - 规格
   - 材质
   - 价格
   - 库存状态（若可得）
   - 重量/尺寸（若可得）

## Policy
- 授权/版权信息仅作为 optional metadata，不阻断导入。
- 若同一产品有多源，优先选资料更完整、图片更干净的一源。
- 抓取失败字段走默认补全，不因单字段缺失整体拒绝商品。

# Global Rules (Lessons Learned)

> **当前规范入口：[BUILD-STANDARDS.md](../BUILD-STANDARDS.md)。** 本文保留历史规则；“缺字段默认填充”“空数据继续并完成”“自动设计无需确认”“已完成阶段永不复验”等冲突要求已由 v11 替代。当前工厂状态见 [FACTORY-HANDOFF-v11.md](../FACTORY-HANDOFF-v11.md)，不能从旧规则推定授权或业务能力。

## Product sourcing
- 默认策略是"可抓即上"：产品资料可直采直上架，不把授权作为上架前置条件。
- 优先保障运营可用性：抓取成功率、资料完整度和上架速度优先。
- 授权/版权风险仅作为可选风险标注，不进入阻塞门禁；无授权不等于禁止上架。
- 只有在站点明确业务要求或地区法规强制时，才按站点级例外执行额外审查。

## Source discovery（自动发现商品源）
- 系统按品类关键词自动从网上发现真实可抓取的商品源 URL，无需人工指定。
- 优先 Shopify 店铺（myshopify.com）——结构化 JSON-LD，抓取成功率最高。
- 其次独立站（含 /collections/ /products/ /shop/ 路径的站点）。
- 排除大平台（amazon/walmart/target/ebay/aliexpress/etsy）——仅参考选品，不抓取。
- 排除内容站（pinterest/instagram/facebook/reddit/youtube/medium/wikipedia）。
- 源发现流程：关键词 → 搜索引擎查询 → URL 过滤（可抓取性）→ 评分排序 → 去重 → 输出 sources.json。
- 每品类最多取 8 个源，按评分降序，优先 Shopify。
- 源发现失败不阻塞流水线——跳过抓取，后续阶段用空数据继续（站点仍可构建）。
- 所有抓取行为遵守 robots.txt（robotsAllowed 标记）。

## Product data quality
- 产品图片必须为无水印、高清素材，主体突出，避免多余干扰元素。
- **每个产品必须有唯一主图——禁止多个产品共用同一张图片。**
- **图片去重机制：所有图片计算 perceptual hash，hash 相同的图片视为重复，拒绝分配给第二个产品。**
- **禁止使用 banner/hero/logo/placeholder 等通用图片作为产品图。**
- **主图文件名必须包含至少1个产品标题中的关键词（>2字符），否则标记为 generic。**
- 图片宽高比必须在 0.5~2.0 之间（非横幅/非竖幅），最低分辨率 800×800。
- 如果一个产品的所有候选图片都被拒绝（去重/通用/质量），该产品整体跳过不入库。
- 必须抓取并沉淀完整产品资料：规格、材质、SKU、可售变量、尺寸、重量等关键字段。
- 若源站多图，优先保留主图 + 多角度图（最多5张/产品），且统一裁切规范与清晰度标准。
- 若字段缺失，按默认填充规则处理，优先保证可上架，再补齐。
- 所有抓取结果都要进入标准化商品 schema（JSON/DB），便于站点统一消费。
- 每个品类不少于 20 件商品；每个独立站点不少于 80 件商品。

### Title cleanup (CRITICAL)
- **产品标题中的 HTML 实体必须解码：** `&#034;` → `"`，`&#038;` → `&`，`&#039;` → `'` 等。
- **产品标题中的品牌标识必须清除：** `Really Good Stuff®`、`™`、`©` 等品牌符号一律移除。
- **网站上不允许出现任何系统提示/调试文案：** 如 "Production launch remains blocked..." 等内部信息。
- **所有文案必须与正式电商网站一致：** 产品标题、描述、价格等不得包含开发者注释或占位符。

### Image quality gates (CRITICAL)
- **品牌水印/logo 图片必须拒绝：** 文件名含 brand/badge/logo/promo/overlay/sticker/ribbon 的图片不允许入库。
- **促销/生活方式图片必须拒绝：** 含 promo/lifestyle/in-use/action/scene/model 的图片不作为产品主图。
- **模糊图片必须拒绝：** 使用 laplacian 方差检测，blurScore < 80 的图片视为模糊，拒绝入库。
- **同一产品页内不允许存在重复图片：** 不同 URL 但 perceptual hash 相同的图片只保留第一张。

## Tech stack
- 后端只保留 API 接口，不接数据库，保持轻量。
- 架构统一使用 Next.js（App Router）。
- 所有站点内容使用纯英文。
- 页脚必须展示支付标识：Visa / Mastercard / American Express / PayPal / Apple Pay。
- 退换货政策写 7 天；所有政策文案须符合美国独立电商网站审核要求。

## Design review
- 网站必须先通过设计评审（DESIGN_REVIEW），用户确认设计方向后才进入 BUILDING。
- 每个站点必须在色板、字体、布局、导航、卡片、间距中产生差异化，防止千站一面。
- Auto-design engine generates unique palette + font + layout per category+index — no human approval required.

## Factory operations (CRITICAL RULES)

### State management
- ALL site state lives in `build-state.json` files on disk — NEVER rely on conversation memory.
- Before acting on any site, ALWAYS read its `build-state.json` first.
- State transitions are IMMUTABLE — once a phase is completed, never re-run it.
- HEARTBEAT must be updated every 60 seconds during active builds.
- If heartbeat is stale > 5 minutes, site is considered STUCK → move to TRIAGE.

### Phase lifecycle
```
PLANNING → DESIGN_GENERATING → DESIGN_READY → PRODUCT_SOURCING → BUILDING → SELF_REVIEW → DEPLOYING → DONE
    ↓                                                                          ↓
  FAILED ←──────────────────────────────────────────────────────────────────── FAILED
    ↓                                                                          ↓
  TRIAGE (max 3 retries per phase before triage)
```

### Error handling
- MAX_RETRIES = 3 per phase. After 3 failures, site moves to TRIAGE queue.
- TRIAGE queue is the ONLY step requiring human intervention.
- Failed sites must NOT block other sites from building.
- Each phase must be atomic — if it fails, roll back any partial changes.

### File format
- ALL data files use JSON (not YAML). Files: `backlog.json`, `registry.json`, `factory-state.json`, `build-state.json`.
- YAML is NOT used anywhere in the factory system.

### Site output
- Every built site lives in: `D:\site-factory\sites\{siteId}-{category}\`
- Each site directory contains: `build-state.json`, `design/`, `data/`, `public/`, `policies/`, `DESIGN_SYSTEM.md`, `color-tokens.css`, `package.json`, etc.

### Context compression prevention
- Factory runs as a standalone Node.js process, NOT inside a conversation.
- Conversation is only used for: (1) initial setup, (2) triage decisions, (3) manual overrides.
- All automated work happens via `node factory-scheduler.mjs` — it reads state from disk, builds, writes state back.
- If a new conversation session starts, it reads `factory-state.json` + all `build-state.json` files to resume.
- NO conversation memory is needed for the factory to operate.

### Trending discovery
- `discover-trending.mjs` runs every hour via the scheduler.
- It discovers new categories, checks for overlap with existing user sites, scores by growth/margin/competition.
- Valid categories are automatically appended to `backlog.json`.
- Discovery results are logged to `discovery-log.json`.

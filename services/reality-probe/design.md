# Reality Probe（防“假完成”）

## Purpose
在 SELF_REVIEW 前强制验证“真实可用性”，避免 mock/内存数据冒充生产实现。

## Probes
1. Dependency probe
   - 声明使用数据库时，必须存在对应依赖和可执行迁移状态。
2. Runtime probe
   - 启动服务后对核心接口真实请求并验证返回。
3. Data probe
   - 验证数据库商品记录真实存在且重启后仍可恢复。
4. Frontend wiring probe
   - 前端真实请求后端，不使用本地静态 mock。
5. Enum consistency probe
   - DB/接口/前端常量一致。

## Gate rule
探针失败则禁止进入 USER_REVIEW，直接回退到 BUILDING/FIXING。

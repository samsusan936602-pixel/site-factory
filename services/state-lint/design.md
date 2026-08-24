# State Lint（状态一致性门禁）

## Goal
防止状态文件互相矛盾，避免“声称完成但实际未完成”。

## Checks
1. 状态一致性
   - site-status / current-state / handoff 三者状态必须一致。
2. Git bootstrap
   - 必须存在 git 仓库、有效 .gitignore、至少一个提交。
3. UTF-8
   - 关键 md/yaml 文件必须为 UTF-8，不接受乱码内容。
4. Evidence freshness
   - 阶段完成声明的时间戳必须晚于相关代码提交。

## Enforcement
状态迁移前强制执行 lint，任一失败则迁移无效。

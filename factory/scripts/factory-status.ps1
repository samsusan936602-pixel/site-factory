# Factory Status（最小看板）
# 显示：总数/各状态数量/当前卡点站点/服务器使用率（基于 registry）

Write-Output "=== Site Factory Status ==="
if (Test-Path "D:\site-factory\factory\registry.yaml") {
  Write-Output "Registry exists: D:\site-factory\factory\registry.yaml"
} else {
  Write-Output "Registry missing."
}

# TODO: parse registry.yaml and count states
# TODO: list review-queue items
# TODO: summarize in-flight sites

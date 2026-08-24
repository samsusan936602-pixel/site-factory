# New Site
# 从 backlog.yaml 取下一个品类 -> 分配资源 -> 初始化站点目录 -> 写 registry.yaml

param(
  [string]$Slug,
  [int]$Port,
  [string]$Server = "ec2-a"
)

Write-Output "Create new site: $Slug on port $Port ($Server)"

# TODO: validate port not in registry/ports_reserved
# TODO: generate site id like SITE-0xx
# TODO: scaffold D:\site-factory\sites\site-0xx-$Slug
# TODO: append to registry.yaml
# TODO: remove from backlog or mark in_progress

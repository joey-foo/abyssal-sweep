#!/usr/bin/env bash
# 更新线上扫雷游戏：修改 index.html 后执行本脚本
set -euo pipefail
cd "$(dirname "$0")"

ENV_ID="underground-pig-d0fehf78b2668aea"
REGION="ap-shanghai"

mkdir -p dist
cp index.html dist/index.html

npx --yes -p @cloudbase/cli@latest tcb hosting deploy ./dist \
  -e "$ENV_ID" -r "$REGION" --entry index.html

echo ""
echo "已更新：https://underground-pig-d0fehf78b2668aea-1548539617.tcloudbaseapp.com/"
echo "CDN 缓存通常几分钟内刷新，可用无痕窗口验证。"
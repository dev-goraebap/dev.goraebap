#!/bin/sh
set -eu

# 로컬 개발 서버 실행 (blog: 5175).
root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if [ ! -d "$root/web/node_modules" ]; then
  echo 'web에서 pnpm install을 먼저 실행하세요.' >&2
  exit 1
fi

cd "$root/web"
exec pnpm dev:blog

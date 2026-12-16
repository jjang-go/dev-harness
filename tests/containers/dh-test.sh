#!/bin/bash
# 사용법: dh-test.sh <full|bare|nonode> <up|shell|reset|rebuild|down|status|build>
set -e
P=${1:?프로필: full|bare|nonode}; CMD=${2:-shell}
case $P in full|bare|nonode) ;; *) echo "알 수 없는 프로필: $P"; exit 1;; esac
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
NAME=dh-$P IMG=dh-test-$P:local
build() { docker build -t "$IMG" -f "$HERE/$P/Dockerfile" "$HERE"; }
up() {
  docker image inspect "$IMG" >/dev/null 2>&1 || build
  docker ps -a --format '{{.Names}}' | grep -qx "$NAME" || docker run -d --name "$NAME" -v "$REPO:/plugin:ro" "$IMG" sleep infinity >/dev/null
  docker start "$NAME" >/dev/null
  echo "$NAME 실행 중. 들어가기: $0 $P shell"
}
case $CMD in
  build) build ;;
  up) up ;;
  shell) up >/dev/null; docker exec -it "$NAME" bash -l -c 'echo "플러그인: /plugin ($(git -C /plugin branch --show-current 2>/dev/null))"; echo "시작: claude --plugin-dir /plugin → /login → /dev-harness:setup"; exec bash' ;;
  reset) docker rm -f "$NAME" >/dev/null 2>&1 || true; up ;;
  rebuild) docker rm -f "$NAME" >/dev/null 2>&1 || true; build; up ;;
  down) docker rm -f "$NAME" ;;
  status) docker ps -a --filter "name=^$NAME\$" --format '{{.Names}}\t{{.Status}}' ;;
  *) echo "명령: up|shell|reset|rebuild|down|status|build"; exit 1 ;;
esac

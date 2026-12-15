#!/bin/bash
# 이미지 빌드 마지막 단계에서 시험 사용자로 실행: Claude Code 설치와 샘플 프로젝트 생성
set -e
curl -fsSL https://claude.ai/install.sh | bash
grep -q '.local/bin' ~/.bashrc || echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
git config --global user.name tester
git config --global user.email tester@example.com
git config --global init.defaultBranch main
mkdir -p ~/sample && cd ~/sample
git init -q
printf '{\n  "name": "sample",\n  "version": "0.0.0"\n}\n' > package.json
printf 'console.log("hello");\n' > index.js
git remote add origin https://github.com/example/sample.git
git add . && git commit -qm "chore: 샘플 프로젝트 생성"

---
name: setup
description: 현재 프로젝트에 dev-harness 규칙 세트(브랜치 전략, 커밋·README·PR·이슈 규칙, 비밀값 커밋 방지와 Claude 읽기 차단, CLAUDE.md, ARCHITECTURE.md, oh-my-claudecode, 세션 도구, harness, security-audit, fluent-korean, Obsidian 지식 볼트, codegraph, 플러그인 자동 갱신)를 초기 세팅한다. "하네스 세팅", "하네스 초기화", "harness setup" 요청 시 사용.
disable-model-invocation: true
---

# dev-harness setup

현재 프로젝트에 하네스를 설치한다. 아래 순서대로 진행하고, 선택이 필요한 지점에서는 항상 `AskUserQuestion`으로 묻는다. 권장안이 있으면 첫 번째 선택지에 `(Recommended)`를 붙인다.

- 질문, 진행 중 설명, 마지막 보고는 모두 한국어로 쓴다. 명령, 경로, 설정 키, 오류 원문은 그대로 둔다. 도구를 호출하기 전에 쓰는 한 줄짜리 진행 설명도 여기에 들어간다. 단계 파일에 영어 명령과 도구 이름이 많아 이런 짧은 설명이 영어로 나오기 쉽다(예: "Installing the OMC and harness plugins first." 대신 "OMC와 harness 플러그인을 먼저 설치합니다."). 새로 세팅하는 환경에는 언어를 정해 줄 CLAUDE.md나 출력 스타일이 아직 없어서, 정하지 않으면 질문은 한국어인데 보고는 영어로 나올 수 있기 때문이다.
- 템플릿 원본은 `${CLAUDE_PLUGIN_ROOT}/templates/`다. 아래 `T/`는 이 경로를 줄여 쓴 것이다.
- 대상은 현재 작업 디렉터리의 git 저장소 루트다. 저장소가 아니면 중단하고 `git init`을 먼저 안내한다.
- 도구(플러그인, 스킬, 명령, CLI)를 설치할지 묻기 전에 이미 설치돼 있는지 먼저 확인하고, 설치돼 있지 않을 때만 묻는다. 이미 있는 도구는 알리기만 한다. 쓰고 있는 도구의 설치 여부를 다시 물으면 답할 필요가 없는 질문이 늘고, 실수로 다시 설치할 수 있기 때문이다.
- 기존 파일을 말없이 덮어쓰지 않는다. 대상 경로에 파일이 이미 있으면 아래 "충돌 처리"를 따른다.
- 설치가 끝나도 커밋하지 않는다. 변경 목록만 보고한다.
- 여러 단계의 질문을 한 번에 묶어 물어도 된다. 다만 각 단계와 층에서 묻도록 정한 질문을 빠뜨리지 않고, 답을 받지 않은 변경은 실행하지 않는다. 앞 단계의 결과에 따라 달라지는 질문(예: Node.js 설치 여부, 설치 경로)은 앞 단계를 실행한 뒤에 묻는다. 묶은 질문 안에서도 "순서" 표의 단계 순서대로 둔다. 묶어 묻다 보면 층 하나의 질문이 빠지거나 순서가 뒤바뀌기 쉽기 때문이다.

## 충돌 처리

- 내용이 템플릿과 같으면 건너뛴다.
- 내용이 다르면 파일 이름과 차이를 보여 주고 `덮어쓰기` / `건너뛰기`를 묻는다. 건너뛴 파일은 마지막 보고에 남긴다.

## 플러그인 층 공통 절차

oh-my-claudecode·harness·fluent-korean·claude-obsidian처럼 Claude Code 플러그인을 쓰는 단계의 플러그인 층은 아래 절차를 따른다. 각 단계에는 플러그인별 값(`id` 접두어, 마켓 이름, 설치 명령, 없을 때 덧붙일 설명, project·local 범위뿐일 때의 영향)과 그 단계에만 있는 처리만 적는다. doctor도 1번의 기준으로 플러그인을 찾는다. 기준을 여기에만 두어 단계마다 어긋나지 않게 하기 위해서다.

1. **찾기**: `claude plugin list --json`에서 `id`가 단계에서 정한 접두어로 시작하고, `scope`가 `user`이거나 `projectPath`가 현재 저장소 루트와 같은 항목을 찾는다. 이 목록에는 다른 프로젝트에만 설치된 항목도 나오므로, 그런 항목은 이 프로젝트에서 쓸 수 없는 것으로 본다. 여러 개가 남으면 `user` 범위를 쓴다.
2. **없음**: 단계에서 정한 "없을 때 덧붙일 설명"과 함께 `설치 (Recommended)` / `설치 안 함`을 묻는다. 설치하면 `claude plugin marketplace list --json`에 단계에서 정한 이름의 마켓이 없을 때만 마켓 추가 명령을 실행하고, 이어서 설치 명령을 실행한다. 실행할 명령을 질문에 함께 보여 준다.
3. **꺼짐**: 찾은 항목의 `enabled`가 `false`면 `claude plugin enable <id>`로 켤지 묻는다.
4. **project·local 범위뿐**: 남은 항목이 project·local 범위뿐이면 다른 프로젝트에서는 이 플러그인을 쓸 수 없다고 알리고(단계에서 정한 영향을 덧붙인다) `user 범위로도 설치 (Recommended)` / `그대로 두기`를 묻는다. 설치하면 2와 같은 명령을 실행한다.
5. **거절과 실패**: 설치·활성화를 거절하거나 명령이 실패하면 오류를 보고하고 그 단계(위 네 단계 중 하나) 전체를 멈춘다. 플러그인 없이는 나머지 층이 쓸모없기 때문이다. `그대로 두기`는 거절이 아니므로 다음 층으로 간다.

## 개발 프로젝트 판정

fluent-korean과 codegraph 단계는 개발 프로젝트인지에 따라 권장안이 달라진다. 판정은 setup 안에서 한 번만 묻고, 뒤 단계는 앞 단계에서 받은 답을 그대로 쓴다. 같은 질문을 두 번 하지 않기 위해서다. doctor도 아래 감지 기준을 쓴다.

- 감지 기준: 아래 중 하나라도 해당하면 개발 프로젝트로 감지한다. 감지는 추정이므로, 사용자가 답한 것만 확인된 판정으로 넘긴다.
  - 루트에 매니페스트(`package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pom.xml`, `build.gradle`, `build.gradle.kts`, `Gemfile`, `composer.json`, `Package.swift`, `pubspec.yaml`, `CMakeLists.txt`, `*.csproj`, `*.sln`)가 있다.
  - `git ls-files`에 소스 파일(`.ts`, `.js`, `.py`, `.go`, `.rs`, `.java`, `.kt`, `.cs`, `.php`, `.rb`, `.swift`, `.c`, `.cpp`, `.scala`, `.dart`, `.vue`, `.svelte` 등)이 있다.
  - `codegraph status --json`의 `initialized`가 `true`이고 `nodeCount`가 0보다 크다. codegraph가 없거나 명령이 실패하면 이 항목은 해당 없음으로 본다.

## 실행 환경 판정

setup의 명령은 모두 bash 문법이다. 시작하기 전에 실행 환경을 한 번 정하고, 단계마다 이 결과를 쓴다.

- Bash 도구가 없으면 시작하지 않는다. native Windows에서 Git for Windows(Git Bash)가 없으면 Claude Code는 PowerShell 도구만 쓰기 때문이다. Git for Windows를 설치한 뒤 Claude Code를 다시 시작하거나, WSL 안에서 setup을 실행하라고 안내하고 멈춘다.
- `uname -s`로 환경을 정한다. `Darwin`이면 macOS, `Linux`면 Linux(WSL 포함), `MINGW`·`MSYS`·`CYGWIN`으로 시작하면 native Windows다.
- native Windows에서는 아래처럼 진행한다. 이 환경은 Docker로 시험할 수 없어서, 확인하지 않은 설치 명령을 실행하지 않기 위해서다.
  - claude-obsidian 단계는 통째로 건너뛴다. 이 플러그인은 native Windows에서 볼트에 쓰는 작업(`init`·`adopt` 등)을 `UNSUPPORTED_PLATFORM`으로 거부한다. 또 훅이 셸 없이 `python3` 실행 파일을 찾는데, python.org 설치 파일은 `python3.exe`를 만들지 않아 훅이 오류 없이 동작하지 않는다. WSL 안에서 setup을 다시 실행하면 쓸 수 있다고 안내한다.
  - Node.js는 자동으로 설치하지 않는다. oh-my-claudecode 단계의 Node 층에서 nodejs.org의 Windows 설치 파일(`.msi`)을 안내한다.

## 순서

아래 표의 순서대로 진행한다. 단계별 절차는 이 스킬 폴더의 `steps/`에 단계마다 한 파일로 있다(`${CLAUDE_PLUGIN_ROOT}/skills/setup/steps/`).

- 각 단계를 시작할 때 그 단계의 파일을 읽고 따른다.
- 단계 파일이 다른 단계를 이름으로 가리키면(예: "oh-my-claudecode 단계의 Node 층") 이 표에서 그 단계의 파일을 찾아 해당 부분을 읽는다.
- 여러 단계의 질문을 묶어 물으려면 묶을 단계의 파일을 먼저 모두 읽는다. 읽지 않은 단계의 질문을 짐작해 묻지 않기 위해서다.

| 단계 | 파일 |
| --- | --- |
| 플랫폼 | `steps/platform.md` |
| 공통 설치 | `steps/common-install.md` |
| 브랜치 전략 | `steps/branch-strategy.md` |
| CLAUDE.md | `steps/claude-md.md` |
| ARCHITECTURE.md | `steps/architecture.md` |
| 서드파티 고지 | `steps/third-party-notices.md` |
| 선택값 기반 설치 | `steps/selected-install.md` |
| oh-my-claudecode | `steps/oh-my-claudecode.md` |
| 세션 도구 | `steps/session-tools.md` |
| harness | `steps/harness.md` |
| security-audit | `steps/security-audit.md` |
| fluent-korean | `steps/fluent-korean.md` |
| claude-obsidian | `steps/claude-obsidian.md` |
| codegraph | `steps/codegraph.md` |
| 자동 갱신 | `steps/auto-update.md` |
| 샌드박스 적용 | `steps/sandbox.md` |
| 마무리 | `steps/finish.md` |

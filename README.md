# dev-harness

내가 쓰는 개발 규칙 세트(하네스)를 프로젝트마다 초기 세팅해주는 나만의 Claude Code 플러그인.

## 사전 요구사항

- Claude Code (플러그인 지원 버전)
- 하네스를 설치할 프로젝트는 git 저장소여야 한다.

## 설치

마켓플레이스를 등록하고 플러그인을 설치한다.

```
/plugin marketplace add jjang-go/dev-harness
/plugin install dev-harness@jjang-go
```

## 사용

| 명령 | 하는 일 |
| --- | --- |
| `/dev-harness:setup` | 현재 프로젝트에 하네스를 설치한다. 플랫폼, 브랜치 전략, CLAUDE.md, ARCHITECTURE.md, oh-my-claudecode 설치 여부, 세션 도구, harness 설치 여부, security-audit 설치 여부, fluent-korean 출력 스타일, claude-obsidian 지식 볼트, codegraph 설치 여부, 플러그인 자동 갱신을 차례로 묻는다. |
| `/dev-harness:doctor` | 설치 상태를 점검하고 문제를 보고한다. 파일은 고치지 않는다. |
| `/dev-harness:update` | 기기 전역에 설치한 도구(하네스 플러그인, security-audit, `~/.claude` 복사본, `omc`·`codegraph` CLI)의 갱신 상태를 보여 주고, 고른 것만 갱신한다. |

`setup`은 기존 파일을 말없이 덮어쓰지 않고, 설치가 끝나도 커밋하지 않는다.

### 갱신

- dev-harness를 켜 둔 프로젝트에서 세션을 시작하면 하루에 한 번 갱신할 것이 있는지 확인하고, 있으면 Claude가 알려 준다. 확인에는 Node.js가 필요하며, 없으면 조용히 건너뛴다.
- 하네스 플러그인은 setup에서 마켓의 자동 갱신을 켜면 Claude Code가 갱신한다. 공식 마켓이 아니면 자동 갱신이 기본으로 꺼져 있다.
- 자동 갱신을 켜기 전에 설치한 dev-harness는 갱신 알림 기능이 없으므로, 한 번은 직접 갱신한다.

  ```
  claude plugin marketplace update jjang-go
  claude plugin update dev-harness@jjang-go --scope user
  ```

### setup이 설치하는 것

| 항목 | 설치 위치 |
| --- | --- |
| 커밋 메시지 템플릿 | `.gitmessage` (`git config commit.template`도 설정) |
| git 커밋 훅 | `.githooks/commit-msg`(커밋 메시지 형식 검사), `.githooks/pre-commit`(비밀 파일·비밀값 검사). `git config core.hooksPath`도 설정 |
| 비밀값 검사 규칙 | `.githooks/secret-files`(비밀 파일 이름), `.gitleaks.toml`(비밀값 규칙), `.claude/rules/secret-scan.md`, `.gitignore` 비밀 파일 패턴(묻고 추가). 비밀값은 gitleaks가 있으면 gitleaks로, 없으면 최소 내장 패턴으로 검사한다. |
| Claude 비밀 파일 읽기 차단 (묻고 추가) | `.claude/settings.json`의 `permissions.deny`(`secret-files`와 같은 목록). 스크립트 같은 간접 읽기까지 막는 샌드박스는 쓰기·네트워크가 함께 제약되므로 묻고 켜며, 기본은 켜지 않는다. |
| 커밋 메시지·README 작성 규칙 | `.claude/rules/commit-message.md`, `.claude/rules/readme-guidelines.md` |
| PR·이슈 템플릿과 작성 규칙 | `.github/` 또는 `.gitlab/`, `.claude/rules/pr-issue-guidelines.md` |
| 기능 명세 템플릿 | `docs/specs/TEMPLATE.md` |
| 브랜치 전략 규칙 (4개 중 선택) | `.claude/rules/branch-strategy.md` |
| 코딩 지침 | `CLAUDE.md` |
| 아키텍처 문서 (선택) | `ARCHITECTURE.md`, `.claude/rules/architecture-doc.md` |
| 서드파티 고지 (선택) | `THIRD_PARTY_NOTICES.md` |
| oh-my-claudecode (선택, 묻고 설치) | 플러그인과 전역 세팅(훅, HUD, `~/.claude/CLAUDE.md`의 OMC 지침)은 기기 전역 `~/.claude/`. 전역 세팅은 MCP 설정이 있으면 `~/.claude.json`, `~/.codex/config.toml`, `~/.omc/`도 바꿀 수 있다. Node.js 20 이상이 필요하며, 없으면 macOS·Linux에서는 쓰고 있는 관리 도구(없으면 nvm을 먼저 설치)로 설치를 묻고 진행한다. CLI `omc`는 npm으로 전역 설치할 수 있을 때 설치하고(`sudo`가 필요하면 사용자가 직접 실행), 아니면 플러그인 스킬로 세팅하도록 안내한다. 기존 `CLAUDE.md` 처리 방식은 묻고 정한다. OMC가 프로젝트에 남기는 실행 상태(`.omc/`, `.omc/skills/` 제외)는 git 전역 제외 파일이나 프로젝트 `.gitignore` 중 고른 곳에서 커밋 제외한다. |
| 세션 도구 (선택, 묻고 설치) | `/save-session`·`/resume-session` 명령(`~/.claude/commands/`), `strategic-compact` 스킬과 `/compact` 제안 훅(`~/.claude/skills/`, `~/.claude/scripts/`, `~/.claude/settings.json`의 `PreToolUse` 훅). 세션 연계 훅(`~/.claude/scripts/hooks/dev-harness-session-link.js`, `UserPromptSubmit`·`PreToolUse`·`SessionStart` 훅)은 `/save-session` 뒤 Obsidian 볼트 저장 제안, 인자 없는 `/resume-session`의 프로젝트 필터, `/compact` 전 저장 안내를 넣는다. 모두 기기 전역이고, 세션 파일은 `~/.claude/session-data/`에 저장된다. 훅에는 Node.js 18 이상이 필요하며, 없으면 oh-my-claudecode 단계와 같은 방법으로 설치를 묻는다. |
| harness (선택, 묻고 설치) | 에이전트 팀과 스킬을 설계해 만드는 플러그인(`/harness:harness`). 기기 전역(user 범위)에 설치한다. 스킬을 실행하면 프로젝트에 `.claude/agents/`, `.claude/skills/`가 생긴다. |
| security-audit (선택, 묻고 설치) | 보안 질문·변경 리뷰·코드베이스 전체 감사를 하는 스킬(cloudflare/security-audit-skill, MIT). 설치할 때 최신 원본을 받아 기기 전역 `~/.claude/skills/security-audit/`에 복사하며, 자동으로 갱신되지 않는다. 감사 스크립트에는 Node.js 18 이상이 필요하지만, 없어도 설치를 묻지 않는다(보안 질문과 부분 검토는 되고 전체 감사만 안 된다). |
| fluent-korean 출력 스타일 (선택, 묻고 설정) | 플러그인·전역 스타일(`fluent-korean-not-coding`)은 기기 전역 `~/.claude/settings.json`, 개발 프로젝트의 코딩용 `fluent-korean`은 `.claude/settings.local.json` 또는 `.claude/settings.json` |
| claude-obsidian 지식 볼트 (선택, 묻고 설치) | 플러그인과 볼트 경로(`env.CLAUDE_OBSIDIAN_VAULT`)는 기기 전역 `~/.claude/settings.json`. 볼트 초기화, Python 3.11 이상 설치도 묻고 진행한다. Python 관리 도구가 없으면 uv를 먼저 설치한다. native Windows에서는 플러그인이 볼트 쓰기를 지원하지 않으므로 이 단계를 건너뛰고 WSL을 안내한다. 프로젝트 노트를 구분하는 규칙은 `.claude/rules/obsidian-vault.md`에 두고 `.git/info/exclude`로 커밋에서 뺀다. |
| codegraph 코드 그래프 (선택, 묻고 설치) | CLI·Claude Code 연결과 한국어 질의 규칙(`~/.claude/rules/codegraph-korean.md`)은 기기 전역, 인덱스는 `.codegraph/` |
| 플러그인 자동 갱신 (묻고 설정) | 하네스 플러그인 마켓의 `autoUpdate`를 기기 전역 `~/.claude/settings.json`의 `extraKnownMarketplaces`에 둔다. |

## 구조

```
.claude-plugin/
  plugin.json        # 플러그인 매니페스트
  marketplace.json   # 마켓플레이스 등록용
skills/
  setup/             # 하네스 설치 스킬 (SKILL.md: 공통 규칙과 순서표, steps/: 단계별 절차)
  doctor/            # 설치 상태 점검 스킬
  update/            # 기기 전역 도구 갱신 스킬
hooks/               # 세션 시작 때 하루 한 번 갱신을 확인하는 훅
templates/           # 프로젝트로 복사될 템플릿과 규칙
  rules/             #   .claude/rules/ 로 설치되는 규칙
  branching/         #   브랜치 전략별 규칙 (gitflow, githubflow, gitlabflow, trunk-based)
  platforms/         #   GitHub·GitLab PR/이슈 템플릿
  docs/              #   ARCHITECTURE.md, 기능 명세 템플릿
  gitmessage         #   커밋 메시지 템플릿
  githooks/          #   git 커밋 훅(commit-msg, pre-commit)과 비밀 파일 목록(secret-files)
  gitleaks.toml      #   비밀값 검사 규칙과 예외
  CLAUDE.md          #   코딩 지침
  session-tools/     #   ~/.claude/ 로 설치되는 세션 도구(save·resume 명령, strategic-compact 스킬과 훅)
  session-link/      #   ~/.claude/scripts/hooks/ 로 설치되는 세션 연계 훅
```

## 로컬 테스트

```
claude --plugin-dir .
claude plugin validate .
```

## 브랜치 전략

이 저장소는 Gitflow를 쓴다. 전체 규칙은 `templates/branching/gitflow/branch-strategy.md`와 같다.

- `main`: 릴리스된 코드만 둔다. 모든 커밋에 버전 태그를 붙인다.
- `develop`: 다음 릴리스를 위한 통합 브랜치
- `feature/*`, `fix/*` 등: `develop`에서 만들어 `develop`으로 병합한다.
- `release/<버전>`: `develop`에서 만든다. 버그 수정, 버전 갱신, 문서만 넣고 `main`에 병합한 뒤 `develop`에도 병합한다.
- `hotfix/<버전>`: `main`에서 만든다. `main`과 `develop` 양쪽에 병합한다.
- 모든 병합은 `--no-ff`로 한다.

## 라이선스

MIT. 전문은 `LICENSE`에 있다. 포함한 서드파티 자료의 고지는 `THIRD_PARTY_NOTICES.md`에 있다.

---
name: doctor
description: 현재 프로젝트에 설치된 dev-harness 상태를 점검하고 문제를 보고한다. `/dev-harness:doctor`로 직접 실행한다.
disable-model-invocation: true
allowed-tools: Read Glob Grep Bash(git config *) Bash(git rev-parse *) Bash(git remote *) Bash(date *) Bash(ls *) Bash(command -v codegraph) Bash(claude mcp get codegraph) Bash(codegraph status --json) Bash(command -v gitleaks) Bash(gitleaks version) Bash(claude plugin list --json) Bash(git ls-files *) Bash(command -v python3) Bash(python3 --version) Bash(which -a python3) Bash(curl -fsSL --max-time 10 https://endoflife.date/api/python.json) Bash(git check-ignore *) Bash(command -v omc) Bash(omc --version) Bash(command -v node) Bash(node --version) Bash(uname -s) Bash(command -v bwrap) Bash(command -v socat)
---

# dev-harness doctor

현재 프로젝트의 하네스 설치 상태를 점검한다. **읽기 전용**이다. 파일을 고치지 않고 결과만 보고한다.

- 템플릿 원본은 `${CLAUDE_PLUGIN_ROOT}/templates/`다. 아래 `T/`는 이 경로를 줄여 쓴 것이다.
- 점검 대상은 현재 작업 디렉터리의 git 저장소 루트다. 저장소가 아니면 그렇다고 보고하고 중단한다.
- 각 항목은 `OK` / `WARN` / `FAIL` / `INFO` 중 하나로 판정한다.
  - `FAIL`: 하네스가 동작하지 않는 상태 (표식 없음, 필수 파일 없음, 설정 불일치)
  - `WARN`: 동작하지만 확인이 필요한 상태 (원본과 다름, 낡음)
  - `INFO`: 선택 설치라 없어도 정상인 상태
- setup의 단계를 이름으로 가리키면 setup 스킬(`${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md`)의 "순서" 표에서 그 단계의 파일을 찾아 읽는다.
- 최소 버전, 권장 값, 설치할 파일 목록처럼 setup 단계 파일이나 규칙에 원본이 있는 값은 그곳에서 읽어 판정하고, 보고에는 읽은 값을 그대로 적는다. 값을 여기에 다시 적지 않는 것은 원본이 바뀌면 점검도 함께 따라가게 하기 위해서다.
- 문제가 있으면 항목마다 고치는 방법을 한 줄로 붙인다. 설치가 빠진 경우는 `/dev-harness:setup`을 안내한다.
- 고치는 방법은 대상 프로젝트 안에서 바로 할 수 있는 행동으로 쓴다. 플러그인 내부 경로(`templates/...`)는 대상 프로젝트에 없으므로 가리키지 않는다. 템플릿 내용이 필요하면 필요한 부분(예: 섹션 제목 목록)을 보고에 직접 보여 준다.

## 원본 비교

설치된 파일과 원본의 대응은 setup 스킬의 단계 파일(`${CLAUDE_PLUGIN_ROOT}/skills/setup/steps/`)에 있는 설치 표와, 표 밖 본문에 적힌 설치 위치(예: CLAUDE.md 단계, claude-obsidian 단계의 프로젝트 층)를 따른다. 대응을 여기에 따로 적지 않는다. 표가 바뀌면 점검도 함께 따라가게 하기 위해서다.

- 설치된 파일은 모두 원본과 비교한다. 같으면 `OK`, 다르면 `WARN`으로 차이를 한두 줄로 요약한다.
- 다르다는 것은 팀이 의도해서 고쳤거나, 플러그인이 갱신되어 설치본이 낡았다는 뜻이다. 어느 쪽인지 단정하지 말고 둘 다 가능하다고 적는다. 원본을 받으려면 `/dev-harness:setup`을 다시 실행하면 된다(다른 파일은 덮어쓰기 전에 묻는다).
- 채워 쓰도록 만든 파일인 `ARCHITECTURE.md`와, 팀이 규칙·예외를 더해 쓰는 `secret-files`·`.gitleaks.toml`은 비교하지 않는다. 뒤의 둘은 8번에서 핵심 설정만 본다.

## 플러그인 판정

9·10·11·13번의 플러그인 층은 setup 스킬(`${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md`)의 "플러그인 층 공통 절차" 1번(찾기) 기준으로 `claude plugin list --json`의 항목을 찾는다. 기준을 여기에 따로 적지 않는다. setup과 판정이 어긋나지 않게 하기 위해서다. 찾은 결과는 아래 순서로 처음 해당하는 판정 하나만 한 줄로 보고한다. 괄호 안의 영향과 user 범위가 필요한 이유는 9·10·11·13번에 각각 적는다.

1. `claude plugin list --json`을 실행할 수 없으면 `INFO`(확인 불가), 찾은 항목이 없으면 `INFO`(설치 안 함). 이때는 9·10·11·13번 중 해당 번호의 나머지 층을 모두 건너뛴다.
2. `enabled`가 `false`면 `WARN`(항목별 영향). 해결: `claude plugin enable <id>`.
3. 찾은 항목이 project·local 범위뿐이면 `INFO`(이 프로젝트에서만 쓸 수 있음. 항목별 이유로 user 범위 설치를 권함).
4. 그 밖에는 `OK`.

## 점검 항목

### 1. 커밋 템플릿

- `git config --get commit.template`이 `.gitmessage`인지 본다. 다르거나 없으면 `FAIL`.
- 루트 `.gitmessage`가 없으면 `FAIL`.
- `git config --get core.hooksPath`가 가리키는 디렉터리에 실행 가능한 `commit-msg`가 있는지 본다. 설정이 없거나 훅이 없으면 `WARN`(빈 소제목을 막지 못함). 실행 권한이 없으면 `FAIL`(훅이 조용히 무시됨).

### 2. 브랜치 전략

- `.claude/rules/branch-strategy.md`가 없으면 `FAIL`.
- 첫 줄이 `<!-- branch-strategy: <이름> -->` 형태이고 `<이름>`이 `gitflow` / `githubflow` / `gitlabflow` / `trunk-based` 중 하나인지 본다. 아니면 `FAIL`(표식을 지웠거나 알 수 없는 전략). 표식이 유효하면 전략 이름을 `OK`에 적고, `T/branching/<이름>/branch-strategy.md`와 비교한다.

### 3. CLAUDE.md

- 루트 `CLAUDE.md`가 없으면 `FAIL`.
- 첫 줄이 `<!-- claude-md: karpathy-guidelines -->`가 아니면 `WARN`(하네스가 설치한 CLAUDE.md가 아님).

### 4. ARCHITECTURE.md

- 루트 `ARCHITECTURE.md`와 `.claude/rules/architecture-doc.md`가 **둘 다 없으면** `INFO`(선택 설치). 이 항목의 나머지는 건너뛴다.
- 한쪽만 있으면 `WARN`(짝이 맞지 않음).
- `마지막 점검: YYYY-MM-DD` 줄을 찾는다. 없거나 `YYYY-MM-DD` 그대로이면 `WARN`(템플릿 상태). 날짜가 1년 넘게 지났으면 `WARN`. 오늘 날짜는 `date +%F`로 얻는다.
- `## 코드맵` 섹션의 `###` 제목과 본문 백틱 이름(`` `이름` ``)을 모은다. 각 이름을 `Grep`/`Glob`으로 저장소에서 찾고, 하나도 없는 이름을 `WARN`으로 나열한다. `<`로 시작하는 이름은 템플릿 자리표시자이므로 `WARN`(채워지지 않음)으로 한 번만 보고한다.

### 5. 규칙과 템플릿 존재

setup 공통 설치 단계 표에서 설치 위치가 `.claude/rules/`인 행과, 선택값 기반 설치 단계 표에서 조건이 `공통`인 행의 설치 위치가 모두 있는지 본다. 없으면 `FAIL`. 나머지 공통 설치 파일(`.gitmessage`, 훅, `secret-files`, `.gitleaks.toml`)은 1·8번에서 본다.

플랫폼 파일은 `.github/` 또는 `.gitlab/` 중 어느 쪽이 있는지로 판단한다.

- 있는 쪽마다 선택값 기반 설치 단계 표의 그 플랫폼 행에 있는 원본 디렉터리(`T/platforms/<플랫폼>/`) 아래 파일이 같은 상대 경로로 모두 있는지 본다. 빠진 파일을 나열한다.
- 둘 다 없으면 `FAIL`. 둘 다 있으면 `INFO`(양쪽 설치됨).
- `git remote get-url origin`의 호스트와 설치된 플랫폼이 어긋나면 `WARN`.

### 6. 서드파티 고지

- 루트 `THIRD_PARTY_NOTICES.md`가 있는지 본다. 없으면 `INFO`(내부 프로젝트라면 정상. 외부에 공개·배포하는 프로젝트이고 CLAUDE.md가 Karpathy 지침이면 `WARN`).

### 7. codegraph

선택 설치다. setup codegraph 단계의 세 층을 차례로 보고, 층마다 한 줄로 보고하며 각각 합계에 센다.

- CLI: `command -v codegraph`가 없으면 `INFO`(설치 안 함). 이 항목의 나머지는 건너뛴다.
- 연결: `claude mcp get codegraph`의 종료 코드가 0이 아니면 `WARN`(Claude가 그래프를 쓰지 못함). 명령 자체를 실행할 수 없으면 `INFO`(확인 불가). 해결: `/dev-harness:setup`을 다시 실행하면 전역 변경 내용을 설명하고 연결한다.
- 한국어 질의 규칙: 연결이 `OK`일 때만 본다. `~/.claude/rules/codegraph-korean.md`가 없으면 `INFO`(한국어 질문에서 codegraph 자동 문맥이 거의 비어 있음). 해결: `/dev-harness:setup`을 다시 실행한다. 있으면 "원본 비교"대로 `T/rules/codegraph-korean.md`와 비교해 같으면 `OK`, 다르면 `WARN`(원본과 다름).
- 인덱스: `codegraph status --json`의 `initialized`가 `false`면 `INFO`(이 프로젝트는 인덱싱 안 함). 해결: `codegraph init`.
  - 인덱싱돼 있으면 `fileCount`와 `lastIndexed`를 `OK`에 적는다.
  - `nodeCount`가 0이면 `WARN`(심볼이 없어 그래프가 비어 있음). `fileCount`는 YAML·설정 파일도 세므로 기준으로 쓰지 않는다. 해결: 소스 코드가 생긴 뒤 `codegraph index --force`로 다시 인덱싱하고, 개발 프로젝트가 아니면 `codegraph uninit`으로 지운다.
  - `index.reindexRecommended`가 `true`면 `WARN`. 해결: `codegraph index --force`.

### 8. 비밀값 커밋 방지

층마다 한 줄로 보고하며 각각 합계에 센다.

- 훅: `git config --get core.hooksPath`가 가리키는 디렉터리에 실행 가능한 `pre-commit`이 있는지 본다. 설정이 없거나 훅이 없으면 `FAIL`(비밀값 커밋을 막지 못함). 실행 권한이 없으면 `FAIL`(훅이 조용히 무시됨).
- 비밀 파일 목록: 하네스 `pre-commit`과 같은 디렉터리에서 `secret-files`를 찾는다. `core.hooksPath`가 `.githooks`가 아니고 그 아래 `pre-commit`이 `.githooks/pre-commit`을 부른다면(setup이 기존 훅에 호출을 덧붙인 경우) `.githooks/`에서 찾는다. 없으면 `FAIL`(훅이 비밀 파일 이름 검사를 건너뜀). 있으면 `.env` 줄이 있는지 보고, 없으면 `WARN`(가장 흔한 비밀 파일을 막지 못함. 팀이 의도했을 수도 있다).
- 비밀값 설정: 루트 `.gitleaks.toml`이 없으면 `INFO`(gitleaks 기본 규칙만 적용됨). 있는데 `useDefault = true`가 없으면 `WARN`(gitleaks 기본 규칙이 꺼지고 이 파일의 규칙만 적용됨. 팀이 의도했을 수도 있다).
- gitleaks: `gitleaks version`을 본다. 해결 방법은 모두 `.claude/rules/secret-scan.md`의 "gitleaks 설치" 절을 따르라는 것이다.
  - 없으면 `WARN`(비밀값을 최소 내장 패턴으로만 검사하고 `.gitleaks.toml`이 적용되지 않음).
  - 그 절의 최소 버전보다 낮거나 버전 번호가 아닌 문구가 나오면 `FAIL`(훅이 실행 오류로 모든 커밋을 막음). `command -v gitleaks` 경로를 함께 적는다.
  - 최소 버전 이상이면 버전을 `OK`에 적는다.
- `.gitignore`: `secret-files`의 패턴 줄(주석 제외) 중 `.gitignore`에 없는 줄이 있으면 `INFO`로 나열한다(선택 설치. 훅이 커밋은 막는다).
- Claude 읽기 차단: `.claude/settings.json`의 `permissions.deny`를 `secret-files`와 맞춰 본다. 기대 항목은 `.claude/rules/secret-scan.md`의 "목록 맞추기" 표로 만들고, 문자열이 정확히 같을 때만 대응으로 본다. 해결은 모두 `/dev-harness:setup`을 다시 실행하거나 그 표대로 직접 고치는 것이다. 아래 중 해당하는 것을 모두 한 줄씩 보고한다.
  1. 파일이 없거나 `Read(` 항목이 하나도 없으면 `INFO`(설치 안 함. Claude가 비밀 파일을 읽을 수 있음)만 보고하고 나머지와 샌드박스 줄은 건너뛴다.
  2. 기대 항목이 빠져 있으면 `WARN`으로 나열한다(그 파일은 커밋만 막히고 Claude는 읽을 수 있음). 표기만 다른 항목이 있을 수 있으므로 그렇다고 덧붙인다.
  3. `Read(!P)` 뒤에 `secret-files`에서 온 긍정 `Read(` 항목이 하나라도 있으면 `WARN`(그 뒤 항목에는 예외가 적용되지 않음). setup을 다시 실행하면 옮길지 묻는다.
  4. `secret-files`에 `!P` 줄이 없는 `Read(!P)`가 있으면 `WARN`(커밋은 막히는 파일을 Claude는 읽을 수 있음).
  5. 해당 없으면 `OK`.
- 샌드박스: 값은 `.claude/settings.local.json`, `.claude/settings.json`, `~/.claude/settings.json` 순으로 처음 나오는 값을 쓴다. `denyRead`·`allowRead`처럼 목록인 값은 범위끼리 합쳐지므로 두 프로젝트 파일의 항목을 합쳐서 본다. 아래 중 해당하는 것을 모두 한 줄씩 보고한다.
  1. `sandbox.enabled`가 `true`가 아니면 `INFO`(꺼짐. deny 규칙은 스크립트 같은 간접 읽기를 막지 못함)만 보고하고 나머지는 건너뛴다.
  2. native Windows면 `WARN`. Linux(WSL 포함)에서 `command -v bwrap`이나 `command -v socat`이 실패하면 `WARN`. 영향과 해결은 `.claude/rules/secret-scan.md` "샌드박스" 표의 플랫폼 행을 따른다.
  3. `sandbox.allowUnsandboxedCommands`가 `false`가 아니면 `WARN`(Claude가 샌드박스 밖에서 다시 실행해 차단을 우회할 수 있음).
  4. "목록 맞추기" 표로 만든 `denyRead`·`allowRead` 항목이 빠져 있으면 `WARN`으로 나열한다. `secret-files`에 대응하는 `!P` 줄이 없는 `allowRead` 항목도 `WARN`(커밋은 막히는 파일을 샌드박스 안 명령이 읽을 수 있음).
  5. 해당 없으면 `OK`.

### 9. fluent-korean 출력 스타일

선택 설치다. 하네스 동작을 막지 않는 개인 환경 설정이므로 `FAIL`은 쓰지 않는다. setup fluent-korean 단계의 세 층을 차례로 보고, 층마다 한 줄로 보고하며 각각 합계에 센다. 권장 값은 setup fluent-korean 단계에 있는 두 스타일 값이다. 아래에서 "전역 권장 값"은 not-coding 스타일, "코딩용 값"은 코딩 지침을 유지하는 스타일을 말한다.

- 아래 세 파일(`~/.claude/settings.json`, `.claude/settings.local.json`, `.claude/settings.json`) 중 JSON으로 읽을 수 없는 파일이 있으면 해당 층을 `WARN`(Claude Code가 이 파일의 설정을 적용하지 못함)으로 보고한다.
- 플러그인: `fluent-korean@` 항목을 "플러그인 판정"대로 본다.
  - 꺼져 있을 때의 영향: 스타일을 골라도 적용되지 않음.
  - user 범위가 필요한 이유: 전역 not-coding 스타일을 다른 프로젝트에도 적용하기 위해서다.
- 전역: `~/.claude/settings.json`의 `outputStyle`을 본다.
  - 전역 권장 값이면 `OK`.
  - 없으면 `WARN`(fluent-korean이 적용되지 않음). 다른 값이면 값을 적어 `WARN`(사용자가 의도했을 수도 있다).
  - 해결: `/dev-harness:setup`을 다시 실행하거나 `outputStyle`에 전역 권장 값을 넣는다.
- 프로젝트: `.claude/settings.local.json`, `.claude/settings.json` 순으로 처음 나오는 `outputStyle`이 이 프로젝트에 실제로 적용되는 값이다. 없으면 전역 값이 적용된다. doctor는 묻지 않으므로 개발 프로젝트 여부는 setup의 "개발 프로젝트 판정" 감지 기준으로 정한다. codegraph 인덱스는 7번에서 본 결과를 쓴다. setup과 판정을 맞추기 위해서다.
  - 개발 프로젝트로 감지되고 적용 값이 코딩용 값이면 어느 파일에서 왔는지 적어 `OK`. 아니면 `WARN`(코딩 지침이 빠진 스타일이나 기본 스타일이 적용됨. setup에서 개발 프로젝트가 아니라고 답했다면 무시해도 된다). 해결: `.claude/settings.local.json`의 `outputStyle`에 코딩용 값을 넣는다.
  - 감지되지 않으면 적용 값을 적어 `INFO`(개발 프로젝트가 아니면 전역 값이 맞다. 코드가 감지 기준 밖에 있을 수도 있다).
- 위 세 파일 중 `outputStyle`이 대소문자를 무시하고 `fluent-korean`을 포함하는데 두 권장 값 중 어느 것과도 정확히 같지 않으면(대소문자, `fluent-korean:` 접두어 누락 등) 그 파일이 속한 층(전역 또는 프로젝트)의 줄을 `WARN`으로 하고 이유를 덧붙인다. 줄을 따로 만들거나 따로 세지 않는다. 이름이 정확히 맞지 않으면 경고 없이 기본 스타일이 적용되기 때문이다.

### 10. claude-obsidian 지식 볼트

선택 설치다. setup claude-obsidian 단계의 층을 차례로 보고, 층마다 한 줄로 보고하며 각각 합계에 센다. 설치하지 않았으면 `INFO`로 끝나지만, 설치했는데 동작하지 않거나 점검할 수 없는 상태(Python 부족, 볼트 경로의 디렉터리 없음·읽기 불가, 규칙 표식 손상)는 7·9번과 달리 `FAIL`로 본다. 앞의 둘은 모든 볼트 작업을 실패하게 하고, 표식이 손상되면 프로젝트 구분 규칙을 점검할 수 없어 노트가 섞여도 알아차리지 못하기 때문이다.

- native Windows: `uname -s`가 `MINGW`·`MSYS`·`CYGWIN`으로 시작하면 이 항목은 한 줄로 끝내고 나머지는 건너뛴다. 이 플러그인은 native Windows에서 볼트에 쓰지 못하고, 훅은 `python3.exe`가 없으면 실행되지 않기 때문이다. 플러그인이 이 프로젝트에서 켜져 있으면 `WARN`(native Windows에서는 볼트 쓰기를 지원하지 않음. 해결: WSL 안에서 쓰거나 `claude plugin disable <id>`로 끈다), 그 밖에는 `INFO`(native Windows는 지원하지 않음. WSL에서 setup을 실행하면 쓸 수 있음)로 적는다.
- 플러그인: `claude-obsidian@` 항목을 "플러그인 판정"대로 본다.
  - 꺼져 있을 때의 영향: 스킬과 훅이 동작하지 않음.
  - user 범위가 필요한 이유: 여러 프로젝트에서 같은 볼트를 쓰기 위해서다.
- Python: `command -v python3`와 `python3 --version`을 본다. 플러그인의 훅과 CLI가 이 `python3`로 실행된다.
  - 없거나 setup claude-obsidian 단계 Python 층의 최소 버전보다 낮으면 `FAIL`(플러그인 스킬과 훅이 실행되지 않음). `which -a python3` 결과를 함께 적는다. 해결: `/dev-harness:setup`을 다시 실행하면 관리 도구를 파악해 설치를 제안한다. 더 높은 버전이 이미 있으면 그 디렉터리를 셸 설정에서 `PATH` 앞쪽에 두고 Claude Code를 다시 시작한다.
  - `curl -fsSL --max-time 10 https://endoflife.date/api/python.json`에서 같은 계열(`cycle`)을 찾는다. 오늘 날짜(`date +%F`)가 `eol`을 지났으면 `WARN`(지원 종료로 보안 수정을 받지 못함), 버전이 `latest`보다 낮으면 `WARN`(보안 패치가 빠졌을 수 있음). 두 경우 모두 `eol`과 `latest`를 적는다. 조회에 실패하면 버전만 적어 `INFO`(취약 여부 확인 불가).
  - 그 밖에는 버전과 경로를 `OK`에 적는다.
- 볼트 경로: `.claude/settings.local.json`, `.claude/settings.json`, `~/.claude/settings.json` 순으로 처음 나오는 `env.CLAUDE_OBSIDIAN_VAULT`가 이 프로젝트에 실제로 적용되는 값이다. 어느 파일에서 왔는지 함께 적는다. JSON으로 읽을 수 없는 파일이 있으면 `WARN`(Claude Code가 이 파일의 설정을 적용하지 못함).
  - 값이 없으면 `WARN`(스킬이 현재 디렉터리와 그 위에서만 볼트를 찾으므로 다른 프로젝트에서는 볼트를 찾지 못함). 해결: `/dev-harness:setup`을 다시 실행하거나 `~/.claude/settings.json`의 `env`에 `"CLAUDE_OBSIDIAN_VAULT": "<볼트 절대 경로>"`를 넣는다.
  - 값의 디렉터리가 없으면 `FAIL`(볼트를 찾지 못해 모든 작업이 중단됨).
  - 디렉터리가 있는데 `ls -A "<경로>"`가 `Operation not permitted`로 실패하면 `FAIL`(macOS가 이 터미널 앱의 접근을 막아 모든 볼트 작업이 실패함. Claude Code 샌드박스 때문이 아님). 해결: 시스템 설정 → 개인정보 보호 및 보안 → 전체 디스크 접근 권한(또는 파일 및 폴더 → iCloud Drive)에서 Claude Code를 실행하는 터미널 앱을 허용하고, 터미널을 완전히 종료한 뒤 다시 연다.
  - 경로에 `Mobile Documents`, `CloudStorage`, `Dropbox`, `OneDrive`, `Google Drive`가 들어 있으면 같은 줄에 `INFO`로 덧붙인다(동기화 폴더. claude-obsidian은 동기화 중 안전성을 보장하지 않으므로 동기화가 끝난 뒤 한 기기에서만 쓴다).
  - 프로젝트 파일에서 온 값이면 `INFO`(이 프로젝트만 다른 볼트를 씀. 의도했을 수도 있다).
  - 위 세 파일 중 `env.CLAUDE_OBSIDIAN_SESSION_CONTEXT`가 `"1"`인 파일이 있으면 같은 줄에 `WARN`으로 덧붙인다(다른 프로젝트의 최근 맥락이 세션에 섞임).
- 볼트 상태: 볼트 경로의 디렉터리가 있고 읽을 수 있을 때만 본다. 읽을 수 없으면 파일이 있는지 판단할 수 없으므로 건너뛴다. 경로에 `.claude-obsidian.json`과 `wiki/`가 모두 있으면 `OK`. `wiki/`만 있으면 `WARN`(예전 형식. 출처 원장과 볼트 설정이 없음). `wiki/`가 없으면 `WARN`(초기화되지 않음). 두 경우 모두 해결: `/dev-harness:setup`을 다시 실행하면 미리 보기를 보여 주고 이전하거나 초기화한다.
- 프로젝트 규칙: `.claude/rules/obsidian-vault.md`가 없으면 `INFO`(이 프로젝트 노트에 태그와 허브가 붙지 않아 다른 프로젝트 노트와 섞임). 이 항목의 나머지는 건너뛴다.
  - 첫 줄이 `<!-- obsidian-vault: <이름> -->` 형태이고 `<이름>`이 영문자·숫자·`-`·`_`로만 되어 있는지 본다. 아니면 `FAIL`(표식을 지웠거나 이름이 태그로 쓸 수 없음). 표식이 유효하면 이름을 `OK`에 적고, `T/rules/obsidian-vault.md`의 `<프로젝트>`를 이 이름으로 바꾼 내용과 비교한다.
  - `git check-ignore -q .claude/rules/obsidian-vault.md`가 실패하면 `WARN`(개인 볼트 규칙이 팀 저장소에 커밋될 수 있음). 해결: `git rev-parse --git-path info/exclude`가 가리키는 파일에 `/.claude/rules/obsidian-vault.md` 줄을 추가한다. `git ls-files`에 이미 있으면 추적 중이라 제외되지 않는다고 함께 적는다.

### 11. oh-my-claudecode

선택 설치다. 하네스 동작을 막지 않는 개인 환경 설정이므로 `FAIL`은 쓰지 않는다. setup oh-my-claudecode 단계의 층을 차례로 보고, 층마다 한 줄로 보고하며 각각 합계에 센다. OMC 자체의 세부 점검은 OMC가 제공하는 `omc doctor`에 맡긴다. 점검 기준을 하네스에 다시 적으면 OMC가 바뀔 때 어긋나기 때문이다.

- 플러그인: `oh-my-claudecode@` 항목을 "플러그인 판정"대로 본다.
  - 꺼져 있을 때의 영향: 스킬, 에이전트, 훅이 동작하지 않음.
  - user 범위가 필요한 이유: 모든 프로젝트에서 OMC 스킬과 에이전트를 쓰기 위해서다.
  - 판정이 `INFO`(설치 안 함)인데 `command -v omc`가 있고 `~/.claude/.omc-version.json`도 있으면, 그 줄을 `INFO`(플러그인 없이 CLI로 세팅됨. 하네스는 플러그인 방식을 기준으로 하며, 둘을 섞으면 훅과 스킬이 중복됨)로 바꿔 적는다. 나머지 층은 그대로 건너뛴다.
- Node: 플러그인이 켜져 있을 때만 본다. `command -v node`가 없거나 `node --version`이 setup oh-my-claudecode 단계 Node 층의 최소 버전보다 낮으면 `WARN`(플러그인 훅이 실행되지 않아 모든 세션에서 오류가 남). 해결: `/dev-harness:setup`을 다시 실행하면 macOS·Linux에서는 관리 도구를 파악해 설치를 제안한다. native Windows에서는 nodejs.org의 설치 파일로 LTS를 설치한다. 쓰지 않으려면 `claude plugin disable <id>`로 끈다. 그 밖에는 버전을 `OK`에 적는다.
- CLI: `command -v omc`가 없으면 `INFO`(플러그인만 사용. `omc doctor`·`omc update`를 쓸 수 없음). 있으면 `omc --version`의 버전을 `OK`에 적는다.
- 전역 세팅: 아래 순서로 처음 해당하는 판정 하나만 적는다.
  1. `~/.claude/.omc-config.json`을 JSON으로 읽을 수 없으면 `WARN`(OMC가 설정을 읽지 못함).
  2. `~/.claude/.omc-version.json`과 `.omc-config.json`의 `setupCompleted`가 둘 다 없으면 `WARN`(OMC 훅과 지침이 세팅되지 않음). 해결: Claude Code 안에서 `/oh-my-claudecode:omc-setup`을 실행하거나 `/dev-harness:setup`을 다시 실행한다.
  3. `.omc-version.json`의 `version`이 `omc --version`과 다르면 `WARN`(세팅이 예전 버전). 해결: `omc setup`을 다시 실행한다.
  4. 그 밖에는 `OK`.
- 커밋 제외: 플러그인이 켜져 있을 때만 보고, 처음 해당하는 판정 하나만 적는다.
  1. `git ls-files .omc ':!.omc/skills'`에 파일이 있으면 `WARN`(OMC 세션 상태가 커밋되어 있음). 해결: 목록을 보여 주고 `git rm -r --cached`로 추적을 끊은 뒤 아래 세 줄을 넣는다.
  2. `git check-ignore -q .omc/state/x`가 실패하면 `INFO`(`.omc/` 실행 상태가 `git status`에 나타남). 해결: `/dev-harness:setup`을 다시 실행하거나, git 전역 제외 파일(기본 `~/.config/git/ignore`) 또는 `.gitignore`에 `.omc/*`와 `!.omc/skills/` 두 줄을 넣는다.
  3. 그 밖에는 `OK`.
- CLI가 있으면 합계 바로 앞에 `omc doctor`로 OMC 설치를 자세히 진단할 수 있다고 한 줄 안내한다. 판정이나 합계에는 넣지 않는다.

### 12. 세션 도구

선택 설치다. 하네스 동작을 막지 않는 개인 환경 설정이므로 `FAIL`은 쓰지 않는다. setup 세션 도구 단계의 설치 표에 있는 `~/.claude/` 파일과 훅을 본다. 훅이 어느 도구에 걸리는지는 setup 세션 도구 단계 첫머리의 기준을 따른다. 아래를 한 줄씩 보고하며 각각 합계에 센다.

- 파일: `save-session`, `resume-session`, `strategic-compact` 중 설치된 것을 적는다. 셋 다 없으면 `INFO`(설치 안 함)로 적고 훅 줄로 간다. 설치된 파일은 "원본 비교"대로 비교해 모두 같으면 `OK`, 다른 것이 있으면 `WARN`(원본과 다름. 사용자가 고쳤거나 설치본이 낡았을 수 있음)으로 적는다. `scripts/` 아래 파일은 한 줄로 묶어 다르거나 빠진 파일 이름만 나열한다. 예전 버전은 필요한 `lib/` 파일이 달라서, 빠진 파일이 있어도 훅이 동작할 수 있기 때문이다.
- 훅: `~/.claude/settings.json`을 JSON으로 읽을 수 없으면 `WARN`(Claude Code가 이 파일의 설정을 적용하지 못함). 읽을 수 있으면 `Edit`와 `Write`에 각각 걸린 이 훅을 센다. 아래 중 해당하는 것을 모두 한 줄씩 보고한다.
  1. 두 도구 모두 0개인데 strategic-compact 스킬이 없으면 줄을 만들지 않는다. 스킬이 있으면 `WARN`(`/compact` 제안이 나오지 않음). 해결: `/dev-harness:setup`을 다시 실행한다.
  2. 한 도구만 0개면 `WARN`(그 도구에서는 호출 수를 세지 않고 제안도 나오지 않음). 해결: `/dev-harness:setup`을 다시 실행한다.
  3. 한 도구에 `command` 문자열이 서로 다른 이 훅이 두 개 이상이면 `WARN`(제안이 두 번씩 나옴). 해결: 그 도구에 걸린 항목 중 하나를 지운다. 문자열이 같은 훅은 Claude Code가 한 번만 실행하므로 해당하지 않는다.
  4. 훅이 걸려 있는데 `~/.claude/scripts/hooks/suggest-compact.js`가 없으면 `WARN`(Edit·Write를 할 때마다 훅 실행 오류가 남). 해결: `/dev-harness:setup`을 다시 실행하거나 훅 항목을 지운다.
  5. 훅이 걸려 있는데 `command -v node`가 없거나 `node --version`이 setup 세션 도구 단계 4번의 기준보다 낮으면 `WARN`(Edit·Write를 할 때마다 훅 오류가 남). 해결: 그 기준 이상의 Node.js를 설치하거나 훅 항목을 지운다.
  6. 훅이 걸려 있고 위에 해당하지 않으면 `OK`.
- 세션 연계 훅: `~/.claude/scripts/hooks/dev-harness-session-link.js`도 없고 setup 세션 도구 단계의 세션 연계 훅 기준표에 있는 세 곳 어디에도 걸려 있지 않으면 `INFO`(설치 안 함). 아래 중 해당하는 것을 모두 한 줄씩 보고한다.
  1. 파일이 있으면 "원본 비교"대로 `T/session-link/session-link.js`와 비교해 다르면 `WARN`(원본과 다름).
  2. 파일은 있는데 세 곳 중 걸려 있지 않은 곳이 있으면 빠진 이벤트를 적고 `WARN`(그 시점에는 지시가 들어가지 않음). 해결: `/dev-harness:setup`을 다시 실행한다.
  3. 한 곳이라도 걸려 있는데 파일이 없으면 `WARN`(그 이벤트마다 훅 실행 오류가 남). 해결: `/dev-harness:setup`을 다시 실행하거나 훅 항목을 지운다.
  4. 걸려 있는데 `command -v node`가 없거나 `node --version`이 위 5번과 같은 기준보다 낮으면 `WARN`(프롬프트를 보낼 때마다 훅 오류가 남). 해결: 그 기준 이상의 Node.js를 설치하거나 훅 항목을 지운다.
  5. 한 곳에 `command` 문자열이 서로 다른 이 훅이 두 개 이상이면 `WARN`(지시가 두 번씩 들어감).
  6. 위에 해당하지 않으면 `OK`.
- 겹침: setup의 "플러그인 층 공통 절차" 1번 기준으로 `id`가 `ecc@`로 시작하는 항목이 켜져 있고 위 훅도 걸려 있으면 `WARN`(그 플러그인도 같은 훅을 실행하므로 제안이 두 번씩 나옴). 해결: 한쪽만 남긴다. 그 밖에는 줄을 만들지 않는다.

### 13. harness

선택 설치다. 하네스 동작을 막지 않는 개인 환경 설정이므로 `FAIL`은 쓰지 않는다. setup harness 단계의 플러그인 층을 한 줄로 보고하고 합계에 센다.

- 플러그인: `harness@` 항목을 "플러그인 판정"대로 본다.
  - 꺼져 있을 때의 영향: `/harness:*` 스킬을 쓸 수 없음.
  - user 범위가 필요한 이유: 모든 프로젝트에서 `/harness:harness`를 쓰기 위해서다.

### 14. security-audit

선택 설치다. 하네스 동작을 막지 않는 개인 환경 설정이므로 `FAIL`은 쓰지 않는다. setup security-audit 단계의 설치 위치를 한 줄로 보고하고 합계에 센다. 원본을 하네스에 두지 않으므로 원본 비교는 하지 않는다.

- `~/.claude/skills/security-audit/SKILL.md`가 없으면 `INFO`(설치 안 함).
- 있는데 `command -v node`가 없거나 `node --version`이 setup security-audit 단계에 적힌 감사 스크립트의 최소 버전보다 낮으면 `WARN`(보안 질문과 부분 검토는 되지만 전체 감사 스크립트가 실행되지 않음). 해결: 그 버전 이상의 Node.js를 설치한다. oh-my-claudecode 플러그인을 쓰는 경우에는 `/dev-harness:setup`을 다시 실행하면 그 단계의 Node 층에서 설치를 제안한다.
- 그 밖에는 `OK`. 자동으로 갱신되지 않으므로 `/dev-harness:update`로 갱신한다고 덧붙인다. `.dev-harness-source`가 없으면 설치 커밋을 몰라 갱신 알림이 나오지 않는다고 함께 적는다.

### 15. 플러그인 자동 갱신

하네스 동작을 막지 않으므로 `FAIL`은 쓰지 않는다. setup 자동 갱신 단계의 표에 있는 마켓 중 `claude plugin marketplace list --json`에 등록된 것만, 그 단계 2번 기준으로 자동 갱신 상태를 본다. 마켓마다 한 줄로 보고하며 각각 합계에 센다.

- 그 단계 3번의 끄는 환경 변수가 있으면 마켓마다 줄을 만들지 않고 한 줄로 `WARN`(변수 이름, 모든 마켓의 자동 갱신이 꺼짐)을 적는다. 해결: 그 변수를 지우거나 `FORCE_AUTOUPDATE_PLUGINS`를 `1`로 둔다.
- 켜져 있으면 `OK`, 꺼져 있으면 `INFO`(새 버전이 나와도 직접 갱신하기 전까지 예전 버전을 씀). 해결: `/dev-harness:setup`을 다시 실행하거나 `/plugin` → Marketplaces에서 켠다.

## 보고 형식

1. 항목별로 한 줄씩 `판정 항목 — 근거`를 나열한다. 원본 비교 결과는 해당 항목 아래에 붙인다.
2. 마지막에 `FAIL n건, WARN n건, OK n건, INFO n건`으로 합계를 적는다.
3. `FAIL`이 있으면 먼저 고칠 순서를 제안한다.

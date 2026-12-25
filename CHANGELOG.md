# 변경 이력

릴리스마다 사용자가 알아야 할 변경을 적는다. 괄호 안 번호는 해당 PR이다. 0.4.0까지의 단계 번호(①~⑪)는 각 릴리스 당시의 `/dev-harness:setup` 번호다. 0.5.0부터는 단계를 이름으로 적는다.

## 0.6.0 (2026-12-24)

0.5.0 이전 버전은 자동 갱신이 꺼져 있으므로 한 번은 직접 갱신한다: `claude plugin marketplace update jjang-go`, `claude plugin update dev-harness@jjang-go --scope user`. 그다음 `/dev-harness:setup`을 다시 실행하면 자동 갱신 단계와 새 훅이 설치된다.

### 추가

- `/dev-harness:update`: 하네스 도구(플러그인, oh-my-claudecode, codegraph, security-audit, `~/.claude` 복사본)가 최신인지 확인하고 갱신한다 (#42)
- setup 자동 갱신 단계·doctor 15: 하네스 마켓 중 자동 갱신이 꺼진 것을 묻고 `extraKnownMarketplaces.<마켓>.autoUpdate`를 켠다 (#42)
- 갱신 알림 훅: 세션을 시작할 때 하루 한 번 낡은 설치본과 새 커밋을 확인해 알린다 (#42)
- setup 세션 도구 단계: 세션 연계 훅. `/save-session` 뒤 볼트 저장 제안, 인자 없는 `/resume-session`은 이 저장소의 세션만 후보로 삼음, `/compact` 전에 `/save-session` 권장 (#41)
- setup codegraph 단계: 한국어 질문을 코드 식별자로 바꿔 `codegraph_explore`를 호출하게 하는 전역 규칙 (#41)

### 변경

- setup과 update는 도구를 호출하기 전의 한 줄 설명도 한국어로 쓴다 (#44)

### 수정

- gitleaks 설치 스크립트가 임시 폴더를 지우지 않아 tar와 체크섬 파일이 남던 문제 (#43)
- `strategic-compact`를 직접 호출하면 `/compact` 요약이 지나치게 길어져 붙여 넣어도 명령으로 실행되지 않던 문제. #25에서 더한 직접 호출 출력 형식을 지우고 원본 동작으로 되돌렸다 (#45)

## 0.5.0 (2026-12-19)

### 추가

- setup security-audit 단계·doctor 14: cloudflare/security-audit-skill(MIT)을 설치할지 묻는다. 설치할 때 최신 원본을 받아 `~/.claude/skills/security-audit/`에 복사하고 `LICENSE`를 함께 둔다. 자동으로 갱신되지 않는다 (#38)
- setup 시험 컨테이너(`tests/containers/`)와 재현 시나리오(`tests/scenarios.md`) (#31)

### 변경

- setup 단계별 절차를 `skills/setup/steps/`의 단계 파일로 나누고, 단계를 번호 대신 이름으로 가리킨다. setup은 단계를 시작할 때 그 파일을 읽는다 (#33)
- setup은 질문, 진행 설명, 마지막 보고를 한국어로 쓴다 (#35)
- setup은 도구를 설치할지 묻기 전에 이미 설치돼 있는지 확인하고, 없을 때만 묻는다. 세션 도구 단계도 설치된 것은 다시 묻지 않는다 (#37)
- 쓰지 않던 빈 `hooks/hooks.json`과 `agents/`를 지웠다 (#36)

### 수정

- Node.js를 다시 시도해 설치했을 때 실패한 계열이 남는다는 안내가 마무리 보고에 없던 문제 (#32)
- 샌드박스가 이미 켜져 있으면 샌드박스 적용 단계를 건너뛰어 `denyRead`·`allowRead` 항목을 채우지 못하던 문제 (#34)
- 하위 번호로 가라는 "다음 단계로 간다"가 다음 setup 단계로 읽혀 `omc setup`이나 훅 등록을 건너뛸 수 있던 문제 (#34)

## 0.4.0 (2026-12-16)

### 추가

- setup ⑥·doctor 11: oh-my-claudecode(OMC). 플러그인 user 범위 설치, Node.js 20 이상 확인, CLI(`omc`) 설치와 전역 세팅(`omc setup`), `~/.claude/CLAUDE.md` 처리 방식 선택 (#17)
- setup ⑥: OMC 실행 상태(`.omc/*`, `!.omc/skills/`)를 전역 제외 파일이나 프로젝트 `.gitignore`에 넣을지 묻는다 (#20)
- setup: 실행 환경(macOS·Linux·WSL·native Windows) 판정. Node.js·Python 관리 도구가 없으면 nvm·uv 설치를 제안하고, native Windows에서는 claude-obsidian을 건너뛰고 WSL을 안내한다 (#21)
- setup ⑤-a·doctor 8: `secret-files` 목록으로 프로젝트 `.claude/settings.json`에 비밀 파일 읽기 차단(`permissions.deny`)을 넣고, 샌드박스를 켤지 묻는다(기본은 끄기 권장) (#22)
- setup ⑦·doctor 12: 세션 도구 `/save-session`, `/resume-session`, `strategic-compact` 스킬과 `/compact` 제안 훅을 `~/.claude/`에 설치한다. MIT 원본을 포함하고 서드파티 고지를 추가했다 (#23)
- setup ⑧·doctor 13: harness 플러그인을 user 범위로 설치할지 묻는다 (#23)
- `strategic-compact`를 직접 호출하면 압축 판단, 압축 전에 남길 것, 붙여 넣을 `/compact` 명령을 차례로 답한다 (#25)
- 이 파일(`CHANGELOG.md`)

### 변경

- setup 플러그인 단계 순서: OMC를 맨 앞(⑥)에 두고, 세션 도구 ⑦, harness ⑧, fluent-korean ⑨, claude-obsidian ⑩, codegraph ⑪ 순서로 묻는다 (#18, #23)
- 플러그인 설치·판정 절차를 setup의 "플러그인 층 공통 절차" 한 곳으로 모으고 doctor가 이를 참조한다 (#16)
- doctor는 자동으로 호출되지 않는다. `/dev-harness:doctor`로 직접 실행해야 한다. harness 스킬과 "하네스 점검" 요청이 겹치지 않게 하기 위해서다 (#24)
- setup 마무리 보고 맨 앞에 "다음에 할 일"을 둔다. 플러그인·훅·MCP·셸 설정을 바꿨으면 Claude Code를 종료하고, 셸 설정을 바꿨다면 새 셸에서 다시 실행한 뒤 doctor를 실행하라고 안내한다 (#27)

### 수정

- fluent-korean 플러그인 판정이 다른 프로젝트에만 설치된 항목을 설치된 것으로 보던 문제 (#15)
- OMC CLI 설치 위치의 쓰기 권한을, 아직 없는 폴더 때문에 쓸 수 없다고 잘못 판정하던 문제 (#19)
- 컨테이너 시험에서 드러난 setup 빈틈 (#26)
  - 질문을 묶어 묻다가 층 하나의 질문을 빠뜨리고 설정을 먼저 바꾸던 문제
  - 새로 설치한 Node.js가 실행되지 않을 때(예: `libatomic.so.1` 없음) 바로 아래 LTS로 다시 시도하는 길이 없던 문제
  - npm 전역 폴더가 `PATH`에 없을 때의 처리(`NPM_BIN` 기록과 셸 설정 추가 질문)
- 질문을 묶을 때 단계 순서가 뒤바뀌던 문제, `~/.claude/CLAUDE.md`의 OMC 블록 생성 여부를 잘못 보고하던 문제, Python 패치 누락에서 권장안이 흔들리던 문제 (#28)

## 0.3.0 (2026-12-01)

### 추가

- setup ⑧·doctor 10: claude-obsidian 지식 볼트 (#12)
  - 플러그인 전역 설치
  - Python 3.11 이상 판정: 지원 종료·패치 누락 여부까지 보고, 관리 도구별 설치·PATH 수정
  - 볼트 경로를 `env.CLAUDE_OBSIDIAN_VAULT`에 기록: 읽기 권한과 동기화 폴더도 확인
  - init·adopt·migrate를 미리 보기 → 승인 → 적용 순서로 실행
  - 프로젝트 태그·허브 규칙 설치: 커밋에서 빠지며, 노트는 한국어로 작성

### 변경

- README와 플러그인 설명 문구를 개인 플러그인 성격으로 변경 (#11)

## 0.2.0 (2026-11-12)

### 추가

- setup ⑦·doctor 9: fluent-korean 출력 스타일. 플러그인 설치·활성화, 전역 `fluent-korean:fluent-korean-not-coding`, 개발 프로젝트는 local(권장)이나 project 설정에 코딩용 `fluent-korean:fluent-korean`을 지정한다 (#8)

### 변경

- setup ⑥: codegraph를 거절하거나 실패하면 마무리 대신 다음 단계로 넘어간다 (#8)

## 0.1.0 (2026-11-09)

첫 릴리스.

- `/dev-harness:setup`: 플랫폼(GitHub·GitLab), 브랜치 전략(4종), CLAUDE.md, ARCHITECTURE.md, 서드파티 고지, codegraph, 비밀값 커밋 방지를 차례로 묻고 설치한다 (#1, #3)
- `/dev-harness:doctor`: 설치 상태를 읽기 전용으로 점검한다
- 템플릿: 커밋 메시지 템플릿·규칙과 git 커밋 훅(`commit-msg`, `pre-commit`), PR·이슈 템플릿과 작성 규칙, 기능 명세 템플릿, 브랜치 전략 규칙 4종, README·아키텍처 문서 규칙, CLAUDE.md, gitleaks 설정과 비밀 파일 목록
- MIT `LICENSE`

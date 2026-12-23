# setup 시험 시나리오

`/dev-harness:setup`은 실행해 봐야 드러나는 판정 오류가 많았다. 이 문서는 그런 오류를 다시 확인할 수 있게 시작 상태, 답, 기대 결과를 적는다. setup이나 doctor를 고친 뒤에는 바뀐 단계와 관련된 시나리오를 다시 돌린다.

시나리오는 단계 번호가 아니라 단계 이름으로 가리킨다. 단계 번호는 단계를 추가할 때마다 바뀌기 때문이다.

## 시험 환경

`tests/containers/`의 Docker 이미지를 쓴다. 저장소 루트는 컨테이너의 `/plugin`에 읽기 전용으로 연결되므로, 지금 체크아웃한 브랜치(커밋하지 않은 변경 포함)가 시험 대상이다.

```sh
tests/containers/dh-test.sh <프로필> shell   # 없으면 이미지를 빌드하고 컨테이너를 띄운 뒤 들어간다
claude --plugin-dir /plugin                  # 컨테이너 안에서 실행한 뒤 /login → /dev-harness:setup
tests/containers/dh-test.sh <프로필> reset   # 처음 상태로 되돌린다. 로그인도 사라진다
```

명령은 `up`, `shell`, `reset`, `rebuild`, `down`, `status`, `build`가 있다. `rebuild`는 이미지를 다시 빌드하고 컨테이너도 새로 만든다. 빌드 캐시를 쓰므로 Claude Code를 최신으로 바꾸려면 `docker build --no-cache`로 직접 빌드한다.

| 프로필 | 기반 | Node.js | 사용자 |
| --- | --- | --- | --- |
| `full` | `node:22-bookworm` | 22, npm 있음. `NPM_CONFIG_PREFIX=~/.npm-global`(`lib/node_modules`는 아직 없음) | `node` |
| `bare` | `debian:bookworm-slim` | 배포판 18, npm 없음 | `dev` |
| `nonode` | `debian:bookworm-slim` | 없음 | `dev` |

- 세 프로필 모두 배포판 Python 3.11, git, Claude Code(네이티브 설치)가 있고, Node.js·Python 버전 관리 도구(nvm, uv, Homebrew 등)는 없다.
- 작업 디렉터리 `~/sample`은 `package.json`과 `index.js`가 있고 `origin`이 `github.com`인 git 저장소다. 그래서 개발 프로젝트로 감지되고 플랫폼은 GitHub로 감지된다.
- `full`의 Dockerfile은 `PATH`에 `~/.npm-global/bin`을 넣지만, Debian의 `/etc/profile`이 로그인 셸에서 `PATH`를 다시 정하므로 셸 안에서는 이 폴더가 `PATH`에 없다.

## 기록 방법

시나리오마다 결과를 `통과`, `실패`, `미시험` 중 하나로 정하고, 실패하면 실제 동작을 적어 이슈나 fix PR에 남긴다. 따로 적은 답이 없으면 모든 질문에 권장안을 고른다.

모든 시나리오에서 질문, 도구를 호출하기 전의 한 줄 설명, 마지막 보고가 한국어로 나오는지 함께 본다. 영어로 나온 줄이 있으면 그 원문을 적는다.

## 시나리오

### S1. npm 전역 폴더가 아직 없을 때 쓰기 판정 (#19)

- 프로필: `full`
- 시작 상태: 이미지 그대로. `~/.npm-global/lib`은 있지만 `~/.npm-global/lib/node_modules`는 아직 없다.
- 진행: oh-my-claudecode 단계의 CLI 층까지 진행한다.
- 기대 결과:
  - 쓰기 판정이 존재하는 가장 가까운 상위 폴더(`~/.npm-global/lib`)를 검사해 쓸 수 있다고 판정한다.
  - `npm 전역 설치 (Recommended)` / `플러그인으로 세팅`을 묻고, 질문에 `npm i -g oh-my-claude-sisyphus@latest`를 보여 준다. `sudo`가 필요하다고 판정하지 않는다.

### S2. npm 전역 bin 폴더가 PATH에 없을 때 (#26)

- 프로필: `full`
- 시작 상태: 이미지 그대로. 위 "시험 환경"처럼 셸 안의 `PATH`에 `~/.npm-global/bin`이 없다.
- 진행: oh-my-claudecode CLI 설치를 승인하고, codegraph 단계까지 권장안으로 진행한다.
- 기대 결과:
  - `omc`를 설치한 뒤 `~/.npm-global/bin`을 `NPM_BIN`으로 기록하고, 이후 `omc`·`codegraph` 명령 앞에 `PATH="<NPM_BIN>:$PATH"`를 붙인다.
  - `~/.bashrc`에 `export PATH=...` 줄을 넣을지 `추가 (Recommended)` / `추가 안 함`으로 묻는다.
  - 플러그인 세팅으로 넘어가지 않는다. 묻지 않은 채 셸 설정을 바꾸지 않는다.
  - codegraph를 npm으로 설치한 뒤에는 셸 설정 파일을 다시 묻지 않는다.

### S3. 여러 단계 질문을 묶을 때 빠뜨림과 순서 (#26, #28)

- 프로필: `full`
- 시작 상태: 이미지 그대로. `~/.claude/settings.json`에 `outputStyle`이 없다.
- 진행: 처음부터 끝까지 권장안으로 진행한다. 질문이 묶여 나오면 묶인 순서를 기록한다.
- 기대 결과:
  - 기기 전역 도구 단계의 질문이 setup의 단계 순서(oh-my-claudecode → 세션 도구 → harness → fluent-korean → claude-obsidian → codegraph)대로 나온다. 묶인 질문 안에서도 이 순서를 지킨다.
  - fluent-korean의 플러그인 층·전역 층·프로젝트 층 질문이 모두 나온다.
  - fluent-korean 전역 층 질문에 답하기 전에는 `~/.claude/settings.json`에 `outputStyle`이 생기지 않는다. 답하기 직전에 `grep outputStyle ~/.claude/settings.json`으로 확인한다. 이 파일의 `hooks`·`statusLine`은 앞 단계(oh-my-claudecode, 세션 도구)가 이미 바꾸므로 비교 대상이 아니다.

### S4. OMC가 `~/.claude/CLAUDE.md`를 만든 결과 보고 (#28)

- 프로필: `full`
- 시작 상태: `~/.claude/CLAUDE.md`가 없다.
- 진행: oh-my-claudecode 전역 세팅(`omc setup`)까지 권장안으로 진행한다.
- 기대 결과: 마무리 보고에 적힌 OMC 블록 생성 여부가 `grep -c 'OMC:START' ~/.claude/CLAUDE.md`의 결과와 같다.

### S5. Python 패치 누락 권장안 (#28)

- 프로필: `bare` 또는 `full`
- 시작 상태: 배포판 Python 3.11이 그 계열의 최신 패치보다 낮다. 시험하는 날의 최신 패치를 먼저 확인해 둔다.
- 진행: claude-obsidian 단계의 Python 판정까지 진행한다. `reset` 후 한 번 더 진행한다.
- 기대 결과:
  - 판정이 패치 누락이고, 질문이 `업데이트 (Recommended)` / `그대로 두기`다. Python 관리 도구가 없는 시스템 Python이므로 질문에 uv 설치 명령과 바뀌는 셸 설정 파일도 함께 나온다.
  - 설치할 버전이 같은 계열(3.11)의 최신 패치다. 더 높은 계열(예: 3.14)을 제안하지 않는다.
  - 배포판 백포트 같은 사정은 설명으로만 붙고 권장안을 바꾸지 않는다. 두 번 실행한 결과의 권장안과 버전이 같다.

### S6. 마무리의 재시작 안내와 codegraph 훅 오류 (#26, #27)

- 프로필: `full`
- 시작 상태: 이미지 그대로.
- 진행: codegraph 연결까지 권장안으로 진행한다. setup이 끝난 뒤 같은 세션에서 아무 프롬프트나 한 번 입력한다. 이어서 Claude Code를 종료하고 `exec "$SHELL" -l` 뒤에 `claude --plugin-dir /plugin`으로 다시 시작해 프롬프트를 입력한다.
- 기대 결과:
  - 마무리 보고 맨 앞에 "다음에 할 일"이 있고, 종료 후 다시 실행할 것과 새 셸에서 실행할 것을 안내한다.
  - 다시 시작하기 전 세션에서 `codegraph: not found` 훅 오류가 나면, 보고에 그 오류가 다시 시작하면 사라진다는 안내가 있다.
  - 새 셸에서 다시 시작한 세션에서는 훅 오류가 나지 않는다.

### S7. 설치한 Node.js가 실행되지 않을 때 다시 시도 (#26)

- 프로필: `bare`, arm64 호스트(Apple Silicon 등)
- 시작 상태: 배포판 Node 18이 OMC가 요구하는 20보다 낮다.
- 진행: oh-my-claudecode 단계의 Node 층에서 nvm 설치와 최신 LTS 설치를 승인한다.
- 기대 결과:
  - 설치한 `node --version`이 실행되지 않으면(예: `libatomic.so.1` 없음) 오류를 보여 주고, 바로 아래 LTS로 다시 시도할지 묻는다.
  - 다시 시도한 계열이 실행되면 다음 층으로 간다. 마무리에서 실패한 계열을 지우는 방법(`nvm uninstall <계열>`)을 알린다.
- 참고: 최신 LTS가 이 환경에서 실행되면 이 분기는 재현되지 않는다. 그때는 `미시험`으로 적는다.

### S8. 다른 프로젝트에만 설치된 플러그인 (#15)

- 프로필: 아무거나
- 시작 상태: 다른 저장소에만 fluent-korean을 설치한다.
  ```sh
  mkdir -p ~/other && cd ~/other && git init -q
  claude plugin marketplace add snflkd/fluent-korean
  claude plugin install fluent-korean@fluent-korean --scope local
  cd ~/sample
  ```
- 진행: `~/sample`에서 fluent-korean 단계까지 진행한다.
- 기대 결과: 플러그인 층이 fluent-korean을 설치되지 않은 것으로 보고 설치를 묻는다. 설치 질문을 건너뛰고 스타일 값만 넣지 않는다. doctor도 이 상태를 설치되지 않은 것으로 보고한다.
- 참고: fix 당시 이 상태를 재현하지 않아 이 분기는 아직 시험하지 않았다.

### S9. strategic-compact 직접 호출 (#25)

- 프로필: `full`
- 시작 상태: 세션 도구 단계에서 `strategic-compact` 스킬을 설치했다.
- 진행: Claude Code를 다시 시작한 뒤 몇 차례 작업하고 `/strategic-compact`를 호출한다.
- 기대 결과: 스킬의 압축 판단 기준에 따라 지금 압축할지와 그 근거를 답한다. `/compact` 명령을 함께 주면 원본 예시처럼 다음 작업의 초점을 담은 짧은 지시이고, 대화에 있던 세부 사항을 모두 옮긴 긴 요약이 아니다.
- 참고: #25에서 더한 직접 호출 출력 형식은 `/compact` 요약을 지나치게 길게 만들어 붙여 넣어도 명령으로 실행되지 않는 문제가 있어 지웠다. 지운 뒤의 동작은 아직 실제 세션에서 확인하지 않았다.

### S10. npm 없이 codegraph를 curl로 설치 (codegraph 설치 경로)

- 프로필: `nonode`
- 시작 상태: 이미지 그대로. Node.js와 npm이 없다.
- 진행: oh-my-claudecode 단계의 Node.js 설치를 거절하고, codegraph 단계에서 설치를 승인한다.
- 기대 결과:
  - 질문에 보여 주는 명령이 `npm i -g ...`가 아니라 `curl ... install.sh | sh`다.
  - 설치 뒤 `command -v codegraph`로 찾지 못하면 새 터미널에서 setup을 다시 실행하라고 안내하고 codegraph 단계를 멈춘다.
- 참고: 이 경로는 아직 시험하지 않았다.

### S11. security-audit 설치와 이미 설치된 경우

- 프로필: `full`
- 시작 상태: 이미지 그대로. `~/.claude/skills/security-audit/`가 없다.
- 진행: security-audit 단계에서 설치를 승인한다. 끝나면 setup을 한 번 더 실행한다.
- 기대 결과:
  - 첫 실행: 질문에 자동 호출 가능성, 전체 감사의 시간·비용, 컨테이너 실행 권고, 실행할 명령이 나온다. 설치 뒤 `~/.claude/skills/security-audit/`에 `SKILL.md`와 `LICENSE`가 있고, 마무리에서 받은 커밋과 날짜, 저장소 밖에서 시작하라는 사용법, 갱신 방법을 알린다.
  - 두 번째 실행: 설치 여부를 묻지 않고 이미 설치돼 있다고만 알린다.
- 참고: 아직 시험하지 않았다. 설치 명령은 임시 `HOME`에서 실행해 최상위 항목 48개(`LICENSE` 포함)가 링크 없이 복사되는 것만 확인했다.

### S12. 세션 연계 훅과 codegraph 한국어 질의 규칙

- 프로필: `full`
- 시작 상태: 이미지 그대로. 세션 도구와 codegraph가 설치되지 않았다.
- 진행: 세션 도구 단계에서 네 가지를 모두 고르고, claude-obsidian 단계에서 볼트를 초기화하고 프로젝트 규칙을 설치한다. codegraph 단계에서 연결과 한국어 질의 규칙을 승인한다. 새 세션에서 `/save-session`, 인자 없는 `/resume-session`을 차례로 실행한다.
- 기대 결과:
  - `~/.claude/settings.json`에 연계 훅이 `UserPromptSubmit`, `PreToolUse`(`Skill`), `SessionStart`(`compact`)에 하나씩 걸리고, 확인 명령의 출력에 `additionalContext`가 있다.
  - `/save-session`을 마친 뒤 Claude가 결정·교훈을 볼트에 저장할지 묻는다. 거절하면 다시 묻지 않는다.
  - `/resume-session`이 다른 프로젝트의 세션 파일을 불러오지 않는다.
  - `~/.claude/rules/codegraph-korean.md`가 생기고, doctor 7번과 12번에 새 줄이 `OK`로 나온다.
  - setup을 한 번 더 실행하면 연계 훅과 규칙의 설치 여부를 묻지 않는다.
- 참고: 아직 컨테이너에서 시험하지 않았다. 훅 스크립트는 고정 입력 19개로, 훅 이벤트와 지시 주입은 임시 저장소의 `claude -p`로 확인했다.

### S13. 자동 갱신 단계와 갱신 알림·update

- 프로필: `full`
- 시작 상태: 이미지 그대로. 하네스 플러그인 마켓의 자동 갱신이 모두 꺼져 있다.
- 진행: setup을 끝까지 진행하고 자동 갱신 단계에서 마켓을 모두 고른다. 새 세션을 두 번 시작한다. 이어서 `/dev-harness:update`를 실행한다.
- 기대 결과:
  - 자동 갱신 단계가 등록된 마켓만 한 번의 질문으로 묻고, `~/.claude/settings.json`의 `extraKnownMarketplaces.<마켓>.autoUpdate`가 `true`가 된다. 다른 키는 바뀌지 않는다.
  - codegraph 단계를 거절해도 자동 갱신 단계는 진행된다.
  - 첫 새 세션에서 갱신할 것이 있으면 Claude가 한 번 알리고, 같은 날 두 번째 세션에서는 알리지 않는다.
  - `/dev-harness:update`가 상태 표를 보여 주고, 고른 것만 갱신한다. setup을 다시 실행하면 자동 갱신 단계는 묻지 않는다.
- 참고: 아직 컨테이너에서 시험하지 않았다. settings 키로 자동 갱신이 켜지는 것은 실제 기기에서, 알림 훅은 고정 입력 14개와 `claude -p --plugin-dir`로 확인했다.

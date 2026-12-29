# oh-my-claudecode

oh-my-claudecode(OMC, MIT 라이선스)는 Claude Code에 전문 에이전트, 작업 흐름 스킬(`/oh-my-claudecode:*`), 훅, 상태 표시줄(HUD)을 더하는 다중 에이전트 오케스트레이션 도구다. 세 부분으로 나뉜다.

- 플러그인: 세션 안에서 쓰는 스킬, 에이전트, 훅을 제공하고 플러그인 갱신으로 업데이트된다. 플러그인이 없으면 `omc setup`이 같은 것을 `~/.claude`에 직접 복사하는데, 두 방식이 섞이면 훅과 스킬이 중복된다. 그래서 이 하네스는 플러그인 방식을 기준으로 한다.
- CLI `omc`: npm 패키지 이름은 `oh-my-claude-sisyphus`다(플러그인 이름과 다르다). 전역 세팅(`omc setup`), 진단(`omc doctor`), 갱신(`omc update`)에 쓴다.
- 전역 세팅: `~/.claude` 아래 훅, HUD, `CLAUDE.md`의 OMC 지침을 맞춘다. 모든 프로젝트에 적용된다.

OMC의 훅은 모두 `node`로 실행되므로 Node.js 20 이상이 필요하다.

선택값 기반 설치 단계까지 끝낸 뒤 진행한다. 플러그인 층 → Node 층 → CLI 층 → 전역 세팅 층 → 커밋 제외 층 순서로 본다. 모든 층이 기기 전역이나 저장소 파일을 바꾸므로 반드시 묻고 나서 실행한다.

"플러그인으로 세팅"은 CLI 없이 끝내는 경로다. CLI 층과 전역 세팅 층을 건너뛰고 커밋 제외 층으로 가며, 마무리에서 Claude Code를 다시 시작한 뒤 `/oh-my-claudecode:omc-setup`으로 전역 세팅을 하라고 안내한다. 플러그인 스킬이 CLI 없이 같은 세팅을 하기 때문이다.

1. **플러그인 층**: "플러그인 층 공통 절차"를 따른다.
   - `id` 접두어: `oh-my-claudecode@`
   - 마켓: 이름 `omc`, 추가 명령 `claude plugin marketplace add https://github.com/Yeachan-Heo/oh-my-claudecode`
   - 설치 명령: `claude plugin install oh-my-claudecode@omc --scope user`
   - 없을 때 덧붙일 설명: 에이전트·스킬·훅이 모든 프로젝트의 세션에 더해지고, 훅이 프롬프트의 키워드(예: `autopilot`, `ralph`)를 감지해 작업 방식을 바꿀 수 있다. Node.js 20 이상이 필요하며 다음 층에서 확인한다. 새로 설치한 플러그인은 Claude Code를 다시 시작해야 쓸 수 있다.
   - project·local 범위뿐일 때의 영향: 다른 프로젝트에서는 `/oh-my-claudecode:*` 스킬과 에이전트를 쓰지 못한다.
   - `그대로 두기`를 고르면 CLI 층까지만 진행하고 전역 세팅 층은 건너뛴다. `omc setup`은 user 설정의 `enabledPlugins`만 보고 플러그인이 있는지 판단하므로, 전역 훅과 스킬을 따로 설치해 이 프로젝트에서 플러그인과 중복되기 때문이다.
2. **Node 층**: `command -v node`와 `node --version`을 본다.
   - 없거나 20보다 낮으면 플러그인 훅이 모든 세션에서 오류를 낸다고 알리고, macOS·Linux에서는 아래 순서로 설치를 제안한다. native Windows에서는 nodejs.org의 Windows 설치 파일(`.msi`)로 지원 중인 LTS를 설치하라고 안내하고 아래 `끄기`/`켜 두기` 질문으로 간다.
     1. 설치할 계열을 정한다. `curl -fsSL --max-time 10 https://nodejs.org/dist/index.json`의 각 항목은 `version`(예: `v24.24.0`)과 `lts`(LTS가 아니면 `false`)를 담는다. `lts`가 `false`가 아니고 주 버전이 OMC 지원 범위(20~26) 안인 항목 중 가장 높은 주 버전을 고른다. 조회에 실패하면 버전을 정할 수 없으므로 설치를 제안하지 않고, 지원 범위 안의 LTS를 설치하라고 안내한 뒤 `끄기`/`켜 두기` 질문으로 간다.
     2. 관리 도구를 고른다. `command -v node`의 경로에 `.nvm/`, `fnm`, `mise/`, `.asdf/`, `.volta/`가 있으면 그 도구가 지금 Node를 관리하므로 그 도구를 쓴다. 이미 쓰는 도구로 바꿔야 PATH와 설정이 서로 충돌하지 않기 때문이다. 그렇지 않으면 설치된 도구를 nvm(`[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]`. 셸 함수라 `command -v`로는 찾지 못한다), fnm, mise, asdf, Volta 순서로 고른다. 시스템 패키지(`/usr/bin/node`)는 고치지 않는다.

        | 도구 | 명령 |
        | --- | --- |
        | nvm | `. "${NVM_DIR:-$HOME/.nvm}/nvm.sh" && nvm install <계열> && nvm alias default <계열>` |
        | fnm | `fnm install <계열> && fnm default <계열>` |
        | mise | `mise use -g node@<계열>` |
        | asdf | `asdf plugin list`에 `nodejs`가 없으면 먼저 `asdf plugin add nodejs`. 이어서 `asdf install nodejs latest:<계열>`, 0.16 이상이면 `asdf set -u nodejs latest:<계열>`, 그 미만이면 `asdf global nodejs latest:<계열>` |
        | Volta | `volta install node@<계열>` |

     3. 어느 도구도 없으면 nvm을 먼저 설치한다. nvm은 사용자 홈(`~/.nvm`)에 설치되므로 `sudo`가 필요 없고, 전역 npm 패키지도 그 안에 설치되어 CLI 층의 권한 문제가 생기지 않는다. 설치 스크립트가 `~/.bashrc`나 `~/.zshrc`에 nvm을 불러오는 줄을 직접 추가한다. 설치한 뒤 위 표의 nvm 명령을 실행한다.

        ```sh
        V=$(curl -fsSL https://api.github.com/repos/nvm-sh/nvm/releases/latest | sed -n 's/.*"tag_name": *"\([^"]*\)".*/\1/p')
        [ -n "$V" ] && curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/$V/install.sh" | bash
        ```

     4. 현재 경로·버전, 설치할 계열과 고른 이유, 관리 도구와 고른 이유, 실행할 명령, 바뀌는 셸 설정 파일을 보여 주고 `설치 (Recommended)` / `설치 안 함`을 묻는다. 기기의 기본 Node가 바뀌어 다른 프로젝트에도 영향이 간다는 점도 알린다. 설치가 실패하면 다른 방법으로 자동으로 바꾸지 말고 오류를 보고한 뒤 `끄기`/`켜 두기` 질문으로 간다. 사용자가 승인한 것은 보여 준 명령뿐이기 때문이다.
     5. 설치한 뒤 새 셸에서 확인한다. `basename "$SHELL"`이 `zsh`면 `zsh -i -c 'command -v node; node --version'`, 그 밖에는 `bash -i -c`로 실행한다. 지금 셸의 `PATH`는 바뀌지 않으므로 새 셸에서 봐야 한다. 20 이상이 나오면 그 `node`가 있는 디렉터리를 `NODE_DIR`로 기록하고, 이번 setup에서 `node`·`npm`·`omc`·`codegraph`를 실행하는 명령 앞에는 `PATH="<NODE_DIR>:$PATH"`를 붙인다. 그래도 20보다 낮거나 찾지 못하면 결과를 보여 주고 `끄기`/`켜 두기` 질문으로 간다.
        - 설치는 됐는데 `node --version`이 실행되지 않으면(예: `libatomic.so.1` 같은 공유 라이브러리가 없음) 오류를 보여 준다. 1의 기준을 만족하는 LTS 중 바로 아래 주 버전이 있으면 `<그 계열>로 다시 시도 (Recommended)` / `설치 중단`을 묻는다. 다시 시도하면 2에서 고른 도구로 그 계열을 설치하고 이 확인을 다시 한다. 아래 계열이 없거나 `설치 중단`이면 `끄기`/`켜 두기` 질문으로 간다. 실패한 계열은 관리 도구 안에 남으므로 마무리에서 지우는 방법을 알린다(nvm이면 `nvm uninstall <계열>`).
   - `설치 안 함`을 고르거나 설치하지 못했으면 `끄기 (Recommended)` / `켜 두기`를 묻는다. 끄면 `claude plugin disable <id>`를 실행하고, Node.js 20 이상을 설치한 뒤 `claude plugin enable <id>`로 다시 켜거나 setup을 다시 실행하라고 안내한다. 어느 쪽이든 oh-my-claudecode 단계를 멈추고 세션 도구 단계로 간다. CLI도 Node.js가 있어야 동작하기 때문이다.
   - 26보다 높으면 OMC가 명시한 지원 범위(20~26) 밖이라고 알리고 계속한다.
3. **CLI 층**: `command -v omc`가 있으면 `omc --version`으로 버전을 기록하고 다음 층으로 간다. 없으면 설치할 수 있는 상황인지 보고 나눈다.
   - **npm 없음**(`command -v npm` 없음): npm이 없어 CLI를 설치할 수 없다고 알리고 "플러그인으로 세팅"으로 간다.
   - **npm 있음**: 아래 명령으로 전역 설치 위치에 쓸 수 있는지 본다. 종료 코드가 0이면 쓸 수 있다. npm은 없는 폴더를 만들면서 설치하므로, 아직 없는 폴더는 건너뛰고 존재하는 가장 가까운 상위 폴더를 검사한다. 새 기기에는 `<prefix>/lib/node_modules`가 아직 없는 경우가 많아서, 그 폴더만 검사하면 쓸 수 있는 위치도 쓸 수 없다고 잘못 판정한다.

     ```sh
     d="$(npm config get prefix)/lib/node_modules"; while [ ! -e "$d" ]; do d=$(dirname "$d"); done; test -w "$d"
     ```

     - 쓸 수 있으면 `npm 전역 설치 (Recommended)` / `플러그인으로 세팅`을 묻는다. 설치 명령은 `npm i -g oh-my-claude-sisyphus@latest`이고, 질문에 함께 보여 준다.
     - 쓸 수 없으면 `sudo`가 필요하다고 알리고 `플러그인으로 세팅 (Recommended)` / `직접 sudo로 설치`를 묻는다. `sudo`로 설치하면 root 소유 파일이 남아 이후 `omc update`에도 `sudo`가 필요해지기 때문에 권하지 않는다. `직접 sudo로 설치`를 고르면 Claude가 실행하지 않는다. Bash 도구에는 터미널이 없어 `sudo`가 비밀번호를 받지 못하기 때문이다. 사용자에게 프롬프트에 `! sudo npm i -g oh-my-claude-sisyphus@latest`를 입력하라고 안내하고, 끝났다고 하면 아래 확인으로 간다.
   - 설치 명령이 실패하면 오류를 보고하고 "플러그인으로 세팅"으로 간다. 다른 설치 방법으로 자동으로 바꾸지 않는다. 사용자가 승인한 것은 보여 준 명령뿐이기 때문이다.
   - 설치한 뒤 `command -v omc`로 다시 확인한다. 찾지 못하면 `"$(npm config get prefix)/bin/omc"`가 있는지 본다.
     - 있으면 그 `bin` 폴더가 `PATH`에 없는 것이다. 그 폴더를 `NPM_BIN`으로 기록하고, 이번 setup에서 `omc`·`codegraph`를 실행하는 명령 앞에 `PATH="<NPM_BIN>:$PATH"`를 붙인다. 이어서 셸 설정 파일(`basename "$SHELL"`이 `zsh`면 `~/.zshrc`, `bash`면 `~/.bashrc`) 끝에 `export PATH="<NPM_BIN>:$PATH"` 줄을 넣을지 `추가 (Recommended)` / `추가 안 함`을 묻는다. 그 밖의 셸은 이 파일들을 읽지 않으므로 줄만 보여 주고 직접 넣으라고 안내한다. 넣지 않으면 새 터미널에서도 `omc`와 npm으로 설치한 다른 명령을 찾지 못한다고 알린다.
     - 없으면 설치가 실패한 것으로 보고 "플러그인으로 세팅"으로 간다.
4. **전역 세팅 층**: CLI가 있고 플러그인 층에서 user 범위 항목을 쓰게 됐을 때만 진행한다.
   1. 세팅 여부를 본다. `omc setup`은 `~/.claude/.omc-version.json`을, `/oh-my-claudecode:omc-setup`은 `~/.claude/.omc-config.json`의 `setupCompleted`를 남긴다. 어느 한쪽만 있을 수도 있고 둘 다 있을 수도 있다. 읽을 수 없는 JSON이면 고치지 말고 그렇다고 보고한 뒤 이 층을 끝낸다.
      - 둘 다 없으면 2번으로 간다.
      - `.omc-version.json`의 `version`이 `omc --version`과 다르면 세팅이 예전 버전이라고 알리고 `다시 세팅 (Recommended)` / `그대로 두기`를 묻는다. `다시 세팅`이면 2번으로 가고, 아니면 이 층을 끝낸다.
      - 그 밖에는 이미 세팅됐다고 알리고 이 층을 끝낸다.
   2. `omc setup`이 바꾸는 것을 알린다.
      - `~/.claude/settings.json`의 `hooks`와 `statusLine`. 다른 도구가 설정한 `statusLine`은 바꾸지 않는다. 예전 OMC 훅 스크립트는 지운다.
      - `~/.claude/hud/`, `~/.claude/.omc-config.json`, `~/.claude/.omc-version.json`, `~/.claude/CLAUDE.md`(아래에서 묻는다)
      - `~/.omc/template-version.json`. `OMC_STATE_DIR`이 설정돼 있으면 그 아래에 생긴다.
      - Claude Code에 MCP 서버 설정이 있으면 `~/.omc/mcp-registry.json`, `~/.claude.json`, `~/.codex/config.toml`도 바뀔 수 있다. 이전 setup에서 codegraph를 연결했다면 해당한다.
      - 플러그인 캐시가 불완전하면 CLI 패키지의 파일로 채운다.
      - user 범위 플러그인이 켜져 있으므로 스킬과 에이전트는 `~/.claude`에 복사하지 않는다.

      그다음 `세팅 (Recommended)` / `세팅 안 함`을 묻는다. `세팅 안 함`이면 이 층을 끝내고, 마무리에서 `/oh-my-claudecode:omc-setup` 안내를 한다.
   3. `~/.claude/CLAUDE.md` 처리 방식을 정한다. 파일이 없으면 묻지 않고 OMC 지침으로 새로 만든다. 파일이 있으면 첫 몇 줄을 보여 주고 아래 중 고르게 한다. 이미 `<!-- OMC:START -->` 블록이 있으면 첫 선택지는 그 블록만 갱신한다고 알린다.
      - `OMC 지침 넣기 (Recommended)`: OMC 지침 블록이 파일 맨 위에 들어가고, 기존 내용은 `<!-- User customizations -->` 줄 아래로 옮겨진다. 바꾸기 전에 `~/.claude/CLAUDE.md.backup.<시각>.<난수>` 백업이 생긴다. 예전 보존 모드가 남긴 `~/.claude/CLAUDE-omc.md`가 있으면 백업한 뒤 지운다.
      - `CLAUDE.md 건드리지 않기`: `~/.claude/.omc-config.json`에 `"claudeMdEnabled": false`를 넣는다. 다른 키는 건드리지 않고, 파일이 없으면 이 키 하나만 담아 만든다. OMC 지침 없이 에이전트와 스킬만 쓰게 되며, 되돌리려면 이 키를 지우고 `omc setup`을 다시 실행한다.
      - `보존 모드`: 기존 내용은 그대로 두고 OMC 지침을 `~/.claude/CLAUDE-omc.md`에 따로 둔다. CLI로는 고를 수 없으므로 "플러그인으로 세팅"과 같이 안내하고 이 층을 끝낸다. OMC 설명에 따르면 이 지침은 `omc`로 실행할 때 적용된다. 다만 기존 파일 끝에 `@CLAUDE-omc.md` 가져오기 줄이 붙으므로 `claude`에서도 읽힐 수 있다(확인하지 않음).
   4. `cd "$HOME" && env -u CLAUDE_PLUGIN_ROOT -u OMC_PLUGIN_ROOT omc setup`을 실행한다.
      - 홈에서 실행하는 이유: `omc setup`은 실행 위치의 저장소에 `.omc/template-version.json`을 남긴다. 대상 프로젝트에 파일이 생기지 않게 한다.
      - 두 환경 변수를 지우는 이유: `omc setup`은 이 값을 OMC 플러그인 위치로 받아들인다. 다른 플러그인의 경로가 들어 있으면 그 캐시에 OMC 파일을 복사할 수 있다.
      - 출력의 `Backed up existing CLAUDE.md to …` 줄에서 백업 경로를 기록한다. 실패하면 출력을 그대로 보고하고 이 층을 끝낸다.
   5. `~/.claude/.omc-version.json`이 생겼는지 확인한다. 3에서 `CLAUDE.md 건드리지 않기`가 아니었다면 `~/.claude/CLAUDE.md`에 `<!-- OMC:START -->` 줄이 있는지도 보고, 마무리 보고에는 이 확인 결과대로 적는다. 출력에 백업 줄이 없다는 것만으로 파일이 생기지 않았다고 판단하지 않는다. HUD, 팀 기본값 같은 선택 사항은 `/oh-my-claudecode:omc-setup`에서 대화로 정한다고 알린다.
5. **커밋 제외 층**: 플러그인 층을 마치고 이 프로젝트에서 플러그인이 켜져 있으면 진행한다. 앞 층의 결과와 무관하다. OMC 훅은 세션마다 저장소 루트의 `.omc/`에 실행 상태(`.omc/state/` 등)를 쓴다. 제외하지 않으면 OMC를 쓰는 모든 프로젝트의 `git status`에 이 폴더가 나타나고, 세션 상태가 커밋될 수 있다. `.omc/skills/`는 OMC가 프로젝트 스킬을 커밋하도록 두는 곳이므로 제외하지 않는다.
   1. `git check-ignore -q .omc/state/x`가 성공하면 이미 제외된 것이므로 이 층을 끝낸다. 파일이 없어도 규칙만으로 판정된다.
   2. 아래 세 줄을 어디에 넣을지 고르게 한다. 넣을 줄을 질문에 함께 보여 준다.

      ```
      # oh-my-claudecode 실행 상태 (dev-harness)
      .omc/*
      !.omc/skills/
      ```

      - `전역 제외 파일 (Recommended)`: git 전역 제외 파일의 끝에 넣는다. 위치는 `git config --global core.excludesFile` 값이 있으면 그 값(`~`는 홈으로 바꾼다)이고, 없으면 `${XDG_CONFIG_HOME:-$HOME/.config}/git/ignore`다. 파일이나 상위 폴더가 없으면 만들고, `core.excludesFile`은 새로 설정하지 않는다. 기기마다 한 번만 넣으면 이 기기의 모든 저장소에 적용되고 팀 저장소는 바뀌지 않는다. OMC는 user 범위로 설치한 개인 도구이므로, 그 도구가 남기는 파일도 개인 설정으로 제외한다. 대신 OMC를 쓰는 다른 팀원은 각자 넣어야 한다.
      - `프로젝트 .gitignore`: 이 저장소의 `.gitignore` 끝에 넣는다. 파일이 없으면 만든다. 커밋되므로 팀원 모두에게 적용되지만, OMC를 쓰지 않는 팀원에게도 이 줄이 보이고 프로젝트마다 넣어야 한다.
      - `추가 안 함`
   3. 넣었다면 `git check-ignore -q .omc/state/x`로 다시 확인한다. `git ls-files .omc ':!.omc/skills'`에 이미 추적 중인 파일이 있으면 제외 설정이 적용되지 않는다고 알리고 목록을 보여 준다.

# claude-obsidian 지식 볼트

claude-obsidian(MIT 라이선스)은 Obsidian 볼트를 출처가 남는 위키로 관리하는 플러그인이다. `/claude-obsidian:save`(대화 결과 저장), `/claude-obsidian:wiki-ingest`(자료 정리), `/claude-obsidian:wiki-query`(볼트 검색), `/claude-obsidian:autoresearch`(웹 조사) 같은 스킬을 제공한다. 볼트를 바꾸는 작업은 모두 미리 보기를 거쳐 사용자가 승인한 트랜잭션으로만 적용된다. 대화를 자동으로 기록하거나 정해진 시각에 웹을 조사하는 기능은 의도적으로 없다. 검토를 거치지 않은 내용과 비밀값이 볼트에 쌓이지 않게 하기 위해서다.

여러 프로젝트가 볼트 하나를 함께 쓰는 구성을 권장한다. 그래서 플러그인과 볼트 경로는 기기 전역에 두고, 프로젝트는 태그와 허브 페이지로 구분한다.

fluent-korean 단계까지 끝낸 뒤 진행한다. "실행 환경 판정"이 native Windows이면 이 단계 전체를 건너뛰고 codegraph 단계로 간다. 플러그인 층 → Python 층 → 볼트 경로 층 → 초기화 층 → 프로젝트 층 순서로 본다. 프로젝트 층을 뺀 나머지는 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다.

1. **플러그인 층**: "플러그인 층 공통 절차"를 따른다.
   - `id` 접두어: `claude-obsidian@`
   - 마켓: 이름 `agricidaniel-claude-obsidian`, 추가 명령 `claude plugin marketplace add AgriciDaniel/claude-obsidian`
   - 설치 명령: `claude plugin install claude-obsidian@agricidaniel-claude-obsidian --scope user`
   - 없을 때 덧붙일 설명: 위 설명과 함께 아래를 알린다.
     - 모든 프로젝트에서 같은 볼트를 쓰도록 user 범위(전역)로 설치한다.
     - Python 3.11 이상이 필요하다. 다음 층에서 확인한다.
     - 세션 시작 훅은 기본적으로 아무것도 출력하지 않는다. 응답이 끝날 때마다 실행되는 Stop 훅은 볼트의 트랜잭션이나 잠금에 이상이 있을 때만 경고한다. Python이 부족하면 이 훅이 매 응답 끝에 오류를 낼 수 있다.
   - project·local 범위뿐일 때의 영향: 볼트 경로는 기기 전역에 두므로, 다른 프로젝트에서는 같은 볼트를 쓰지 못한다.
   - 공통 절차를 마친 뒤: 새로 설치했든 원래 있었든, 쓸 항목의 `installPath`를 기록한다. 설치했다면 `claude plugin list --json`을 다시 읽고 공통 절차 1번 기준으로 쓸 항목을 다시 고른다. user 범위로 더 설치해 항목이 늘었을 수 있기 때문이다. 초기화 층에서 쓰는 CLI는 `<installPath>/scripts/claude-obsidian.py`다. 아래에서는 이 경로를 `CORE`라고 부른다.
2. **Python 층**: 플러그인의 훅과 CLI는 `PATH`에서 처음 찾은 `python3`로 실행된다. 이 셸의 `PATH`는 Claude Code가 훅을 실행할 때의 `PATH`와 같다고 보고 확인한다.
   1. `command -v python3`와 `python3 --version`으로 경로와 버전을 얻는다. `which -a python3`로 `PATH`에 있는 다른 `python3`도 함께 기록한다.
   2. 버전 지원 상태를 조회한다. `curl -fsSL --max-time 10 https://endoflife.date/api/python.json`의 각 항목은 `cycle`(예: `3.13`), `latest`(그 계열의 최신 패치), `eol`(지원 종료일)을 담는다. 오늘 날짜는 `date +%F`로 얻는다. 아래 순서로 판정한다.
      - 계열이 3.11보다 낮다 → **부족**: 플러그인이 동작하지 않는다.
      - `eol`이 지났다 → **지원 종료**: 보안 수정을 더 받지 못한다.
      - 버전이 `latest`보다 낮다 → **패치 누락**: 보안 수정은 패치 버전으로 나오므로, 이미 공개된 취약점이 고쳐지지 않았을 수 있다.
      - 모두 아니면 **정상**이다. 이 경로를 `PY`로 기록하고 다음 층으로 간다.
      - 조회에 실패하면 취약 여부는 판단할 수 없다고 알리고 3.11 이상인지만 본다.
   3. 지금 `python3`가 정상이 아니면 `which -a python3`의 나머지 후보도 같은 기준으로 판정한다. 정상인 후보가 있으면 새로 설치하지 않는다. 그 후보의 경로와 판정을 보여 주고 6번의 PATH 수정을 제안한다. 이미 쓸 수 있는 Python이 `PATH` 뒤쪽에 있을 뿐인데 새로 설치하면 Python만 하나 더 늘고 문제는 그대로 남기 때문이다. 정상인 후보가 없을 때만 4번부터 진행한다.
   4. 설치할 버전을 정한다.
      - 패치 누락이면 같은 계열의 `latest`로 올린다. 더 높은 계열로 올리지 않는다. 계열이 바뀌지 않아 다른 프로젝트에 주는 영향이 가장 작다.
      - 부족·지원 종료이면 `eol`이 지나지 않은 3.11 이상 계열 중 두 번째로 높은 계열의 `latest`로 정한다. 그런 계열이 하나뿐이면 그 계열을 쓴다. 가장 높은 계열은 막 나와서 관리 도구에 아직 없을 수 있기 때문이다.
      - 조회에 실패했다면 버전을 정할 수 없으므로 설치를 제안하지 않는다. 3.11 이상이며 지원 중인 계열의 최신 패치를 설치하라고 안내하고 넘어간다.
   5. 쓸 관리 도구를 고른다. `command -v pyenv`·`mise`·`asdf`·`uv`·`brew`로 설치된 도구를 보고, 지금 `python3`를 어느 도구가 관리하는지 판단한다.
      - 먼저 `command -v python3`가 돌려준 경로 그대로에 `.pyenv/shims`, `mise/shims`, `.asdf/shims`가 있는지 본다. 있으면 그 도구다. shim은 관리 도구 실행 파일로 이어지는 링크일 수 있어서, 링크를 따라가면 도구를 알아볼 수 없게 되기 때문이다.
      - shim이 아니면 `realpath "$(command -v python3)"`로 얻은 실제 경로를 아래 표에 위에서부터 대어 보고, 처음 맞는 행으로 판단한다. 링크를 따라가야 Homebrew나 uv가 만든 링크를 구별할 수 있기 때문이다.

      | 실제 경로에 포함된 것 | 관리 주체 |
      | --- | --- |
      | `.pyenv/` | pyenv |
      | `mise/` | mise |
      | `.asdf/` | asdf |
      | `uv/python/` | uv |
      | `/Cellar/` 또는 `/opt/homebrew/` | Homebrew |
      | `/Library/Frameworks/Python.framework/` | python.org 설치 파일 |
      | `/usr/bin/`, `/Library/Developer/CommandLineTools/`, `/Applications/Xcode.app/` | 시스템 Python |

      지금 `python3`를 관리하는 도구를 먼저 쓴다. 이미 쓰는 도구로 버전을 바꿔야 PATH와 설정이 서로 충돌하지 않기 때문이다. 시스템 Python, python.org 설치, 판단할 수 없는 경로이면 설치된 도구 중 pyenv, mise, asdf, uv, Homebrew 순서로 고른다. 시스템 Python 자체는 고치지 않는다. 운영 체제가 관리하는 파일이기 때문이다.

      | 도구 | 명령 |
      | --- | --- |
      | pyenv | `pyenv install <버전>` 후 `pyenv global <버전>`. `pyenv install --list`에 버전이 없으면 정의 목록이 낡은 것이므로 먼저 `brew upgrade pyenv`(Homebrew 설치) 또는 `pyenv update`를 제안한다. 빌드에 필요한 의존성이 없으면 설치가 실패할 수 있다고 알린다. |
      | mise | `mise use -g python@<버전>` |
      | asdf | `asdf plugin list`에 `python`이 없으면 먼저 `asdf plugin add python`. 이어서 `asdf install python <버전>`, 0.16 이상이면 `asdf set -u python <버전>`, 그 미만이면 `asdf global python <버전>` (`asdf --version`으로 확인) |
      | uv | `uv python install <버전> --default` (`~/.local/bin`에 `python3`를 만든다). `uv python install --help`에 `--default`가 없는 오래된 uv면 `uv self update`(Homebrew 설치는 `brew upgrade uv`)를 먼저 제안한다. |
      | Homebrew | 그 계열이 이미 설치돼 있으면 `brew upgrade python@<계열>`, 아니면 `brew install python@<계열>`. 버전을 패치 단위로 고를 수 없어 Homebrew에 반영된 최신 패치가 설치되므로, 설치 뒤에도 패치 누락이 남을 수 있다. 또 기본 계열이 아니면 `python3` 이름을 연결하지 않으므로, 설치 뒤 `python3`가 바뀌지 않으면 7번 안내를 따른다. |

      어느 도구도 없으면 uv를 먼저 설치한다. uv는 사용자 홈(`~/.local/bin`)에 설치되므로 `sudo`가 필요 없다. 설치 명령은 `curl -LsSf https://astral.sh/uv/install.sh | sh`이고, 설치 스크립트가 셸 설정 파일(`~/.bashrc`, `~/.zshrc`, `~/.profile` 등)에 `~/.local/bin`을 `PATH`에 넣는 줄을 직접 추가한다. 설치한 뒤 위 표의 uv 명령을 `~/.local/bin/uv`로 실행한다. 6번에서 물을 때 uv 설치 명령과 바뀌는 셸 설정 파일도 함께 보여 준다.
   6. 현재 경로·버전, 판정과 근거(지원 종료일, 최신 패치), 설치할 버전과 고른 이유, 관리 도구와 고른 이유, 실행할 명령을 보여 주고 묻는다. 기기 전역의 기본 Python이 바뀌어 다른 프로젝트에도 영향이 간다는 점도 알린다. 부족이면 `설치 (Recommended)` / `설치 안 함`, 지원 종료·패치 누락이면 `업데이트 (Recommended)` / `그대로 두기`로 묻는다. 권장안은 이 판정으로만 정하고, 배포판이 보안 수정을 백포트할 수 있다는 등의 다른 이유로 바꾸지 않는다. 그런 사정은 질문에 설명으로만 덧붙인다. 설치가 실패하면 다른 도구로 자동으로 바꾸지 말고 오류를 보고한다. 사용자가 승인한 것은 보여 준 명령뿐이기 때문이다.
   7. 설치한 뒤 `command -v python3`와 `python3 --version`을 다시 본다. 정상이면 그 경로를 `PY`로 기록한다. 버전이 그대로면 먼저 새 셸에서 다시 본다(`zsh`면 `zsh -i -c 'command -v python3; python3 --version'`, 그 밖에는 `bash -i -c`). 설치 스크립트나 관리 도구가 셸 설정 파일을 바꿨다면 새 셸에서만 반영되기 때문이다. 새 셸에서 정상이면 그 경로를 `PY`로 기록하고 PATH 수정은 하지 않는다. 새 셸에서도 그대로면 설치한 Python의 경로를 찾아 `PY`로 기록하고(예: uv는 `~/.local/bin/python3`, Homebrew는 `/opt/homebrew/bin/python3.<계열>`) 원인을 찾는다.
      - 저장소에 `.python-version`이나 `.tool-versions`가 있으면 그 파일이 전역 설정을 가린다. 파일 내용을 보여 주고, 이 프로젝트의 Python 버전이 정해져 있다는 뜻이므로 사용자가 직접 판단하게 한다.
      - 그렇지 않으면 아래 PATH 수정을 제안한다.
   8. **PATH 수정**: 3번이나 7번에서 정상인 Python이 `PATH` 뒤쪽에 있거나 `PATH`에 없을 때 실행한다.
      - `which -a python3`로 지금 순서를 보여 준다. 셸 설정에 추가할 줄은 `export PATH="<PY가 있는 디렉터리>:$PATH"`다. 홈 디렉터리는 `$HOME`으로 쓴다.
      - `basename "$SHELL"`이 `zsh`면 `~/.zshrc`, `bash`면 `~/.bashrc` 끝에 덧붙인다. 끝에 두어야 앞쪽에서 `PATH`를 바꾸는 다른 줄보다 우선한다. 그 밖의 셸은 줄만 보여 주고 직접 넣으라고 안내한다.
      - 이 디렉터리에 `python3` 말고 다른 실행 파일이 있으면 목록을 보여 준다. 같은 이름의 시스템 명령보다 먼저 잡히게 되기 때문이다.
      - 추가할 파일과 줄을 보여 주고 `추가 (Recommended)` / `직접 고치기`를 묻는다. 추가했으면 `zsh -i -c 'command -v python3; python3 --version'`(bash면 `bash -i -c`)로 새 셸에서 바뀌었는지 확인한다.
      - Claude Code는 실행될 때의 `PATH`를 훅에 넘기므로, 새 터미널에서 Claude Code를 다시 시작해야 반영된다고 알린다. 이번 setup 안에서는 아래 초기화 층이 `PY`를 직접 쓰므로 계속 진행할 수 있다.
   - 끝까지 `PY`를 정하지 못했으면(거절, 실패, 정상인 Python 없음) 다음 층은 진행하되 초기화 층은 건너뛴다. CLI를 실행할 수 없기 때문이다. 이 경우 플러그인을 꺼 둘지 묻는다(`끄기 (Recommended)` / `켜 두기`). 켜 두면 Stop 훅이 모든 세션에서 응답마다 오류를 내기 때문이다. 끄면 `claude plugin disable claude-obsidian@agricidaniel-claude-obsidian`을 실행하고, Python을 고친 뒤 `claude plugin enable`로 다시 켜거나 setup을 다시 실행하라고 안내한다.
3. **볼트 경로 층**: `~/.claude/settings.json`의 `env.CLAUDE_OBSIDIAN_VAULT`를 읽는다. 플러그인은 이 환경 변수를 프로젝트의 `.claude-obsidian.json`보다 먼저 보므로, 여기에 경로를 두면 모든 프로젝트가 같은 볼트를 쓴다.
   - 이 층에서 다루는 모든 경로는, 디렉터리가 있으면 `ls -A "<경로>"`로 실제로 읽을 수 있는지도 본다. 디렉터리가 있는지만 보면 macOS 개인정보 보호가 막은 폴더를 놓치기 때문이다. `Operation not permitted`가 나오면 Claude Code의 샌드박스가 아니라 macOS가 이 터미널 앱의 접근을 막은 것이다. 이런 경로는 볼트 작업이 모두 실패하므로, 시스템 설정 → 개인정보 보호 및 보안 → 전체 디스크 접근 권한(또는 파일 및 폴더 → iCloud Drive)에서 Claude Code를 실행하는 터미널 앱을 허용하고 터미널을 완전히 종료한 뒤 다시 열라고 안내한다.
   - 경로에 `Mobile Documents`, `CloudStorage`, `Dropbox`, `OneDrive`, `Google Drive`가 들어 있으면 동기화 폴더라고 알린다. claude-obsidian은 동기화 폴더에서의 안전성을 보장하지 않으므로, 동기화가 끝난 뒤 한 기기에서만 쓰라고 함께 알린다.
   - 값이 있고 그 디렉터리를 읽을 수 있으면 경로를 알리고 다음 층으로 간다. 읽을 수 없으면 위 안내와 함께 `권한을 고친 뒤 setup 다시 실행 (Recommended)` / `다른 경로 고르기`를 묻는다. 앞의 것을 고르면 값은 그대로 두고 초기화 층을 건너뛴다.
   - 값이 있는데 디렉터리가 없으면 그렇다고 알리고 `이 경로에 새로 만들기 (Recommended)`와 아래 후보·새 경로를 함께 보여 준다. 새로 만들기를 고르면 값은 그대로 두고 초기화 층에서 만든다.
   - 값이 없으면 Obsidian의 볼트 목록에서 후보를 찾는다. 목록 파일은 macOS `~/Library/Application Support/obsidian/obsidian.json`, Linux `~/.config/obsidian/obsidian.json`, Windows `%APPDATA%\obsidian\obsidian.json`이고, `vaults` 아래 각 항목의 `path`가 볼트 경로다. 실제로 있는 디렉터리만 후보로 삼는다.
   - 후보를 선택지로 보여 주고(가장 최근 `ts` 순으로 최대 3개) 새 경로는 직접 입력하게 한다. 읽을 수 없는 후보와 동기화 폴더 후보는 설명에 그렇다고 적는다. `(Recommended)`는 읽을 수 있는 후보 중 가장 최근 것에만 붙이고, 그런 후보가 없으면 붙이지 않는다. 읽을 수 없는 경로를 고르면 위 안내를 하고, 경로는 기록하되 초기화 층은 건너뛴다. 후보가 없으면 새 경로를 입력받는다(예: `~/Documents/Obsidian/knowledge`). 새 경로는 아직 없는 디렉터리여도 된다. 초기화 층에서 만든다.
   - 입력한 경로의 `~`는 홈 디렉터리로 풀어 절대 경로로 바꾼다. 경로가 지금 프로젝트의 git 저장소 안에 있으면 노트가 프로젝트에 커밋될 수 있다고 알리고 다시 묻는다.
   - 고른 경로를 `env.CLAUDE_OBSIDIAN_VAULT`에 넣는다. fluent-korean 단계와 같이 다른 키는 건드리지 않는다. 파일이 없으면 `env` 하나만 담아 만들고, `env`가 없으면 추가한다. 파일이 JSON으로 읽을 수 없으면 고치지 말고 보고한 뒤 경로를 정하지 않은 것으로 본다. 바꾼 뒤 파일을 다시 읽어 값이 들어갔고 JSON이 깨지지 않았는지 확인한다. 아래를 함께 알린다.
     - 환경 변수는 새 세션부터 적용된다.
     - 특정 프로젝트만 다른 볼트를 쓰려면 그 프로젝트의 `.claude/settings.local.json`에서 `env.CLAUDE_OBSIDIAN_VAULT`를 덮어쓴다.
     - 세션 시작 때 볼트의 최근 맥락(`wiki/hot.md`)을 주입하는 `CLAUDE_OBSIDIAN_SESSION_CONTEXT`는 설정하지 않는다. 볼트 하나를 여러 프로젝트가 쓰므로 다른 프로젝트의 맥락이 섞이기 때문이다.
   - 이 프로젝트의 `.claude/settings.local.json`이나 `.claude/settings.json`에 다른 `env.CLAUDE_OBSIDIAN_VAULT`가 있으면, 이 프로젝트에서는 그 값이 전역 값을 가린다고 알린다.
   - 경로를 정하지 않으면 초기화 층을 건너뛴다.
4. **초기화 층**: 볼트 경로 층에서 정한 경로를 쓴다. 이 세션에는 아직 환경 변수가 없으므로 경로를 인자로 넘긴다. CLI는 `python3` 대신 Python 층에서 정한 `PY`로 실행한다. PATH 수정은 Claude Code를 다시 시작해야 반영되므로, `python3`를 쓰면 이번 실행에서는 여전히 낮은 버전이 잡힐 수 있기 때문이다. 아래 명령은 모두 같은 흐름을 따른다.
   - 먼저 `--apply` 없이 미리 보기를 실행한다. 출력 JSON의 `status`가 `noop`이면 바꿀 것이 없으므로 다음 층으로 간다. `dry-run`이면 `changed_paths`(만들거나 바꿀 파일)를 보여 주고 적용할지 묻는다.
   - 적용은 같은 명령에 `--generated-at <미리 보기의 generated_at> --approved-plan-sha256 <미리 보기의 approved_plan_sha256> --apply`를 붙여 실행한다. 승인 해시는 시각에 묶여 있으므로 미리 보기의 `generated_at`을 그대로 넘겨야 한다.
   - `--force`는 쓰지 않는다. 기존 파일을 바꾸게 되기 때문이다. 오류가 나면 그대로 보고하고 다음 층으로 간다.
   - 적용한 뒤 `"$PY" "$CORE" doctor --vault <경로>`로 볼트를 확인한다.

   경로 상태에 따라 명령을 고른다.

   - `.claude-obsidian.json`과 `wiki/`가 모두 있으면 이미 초기화된 볼트다. 알리고 다음 층으로 간다.
   - `wiki/`는 있는데 `.claude-obsidian.json`이 없으면 예전 형식의 볼트다. 출처 원장과 볼트 설정을 더하는 이전이 필요하다고 설명하고 `이전 (Recommended)` / `이전 안 함`을 묻는다. 이전 명령은 `"$PY" "$CORE" migrate --vault <경로>`다. 기존 노트는 바꾸지 않는다.
   - 경로가 없거나 빈 디렉터리이면 `init`을 쓴다. 명령은 `"$PY" "$CORE" init <경로>`다. `init`은 경로의 상위 디렉터리가 있어야 하므로, 없으면 `mkdir -p <상위 디렉터리>`를 실행할지 함께 묻는다.
   - 그 밖에(기존 Obsidian 볼트나 내용이 있는 폴더) `adopt`를 쓴다. 명령은 `"$PY" "$CORE" adopt <경로>`다. `init`은 기존 파일과 겹치면 멈추지만 `adopt`는 내용이 다른 기존 파일을 건너뛰기 때문이다.
   - `init`·`adopt`는 묻기 전에 무엇이 생기는지 설명하고 `초기화 (Recommended)` / `초기화 안 함`을 묻는다. 생기는 것은 `wiki/` 아래 색인·로그·요약·개요 페이지와 출처·주장 원장(`wiki/meta/ledgers/`), `inbox/`, `.raw/`, `.claude-obsidian.json`, `.gitignore`, 그리고 Obsidian 설정 파일(`.obsidian/` 아래 앱·화면·그래프 설정과 색상 스니펫)이다. 기존 볼트에서는 같은 이름의 파일을 바꾸지 않는다.
5. **프로젝트 층**: 이 프로젝트의 노트를 구분하는 규칙을 설치한다. 볼트의 폴더는 노트 유형으로만 나뉘므로, 규칙이 없으면 프로젝트 사이에 노트가 섞인다. 이 규칙은 내 볼트를 위한 개인 설정이므로 저장소에 커밋하지 않는다.
   1. 프로젝트 이름을 정한다. `.claude/rules/obsidian-vault.md`가 이미 있으면 첫 줄 `<!-- obsidian-vault: <이름> -->` 표식의 이름을 알리고 유지할지 묻는다. 없으면 `basename "$(git rev-parse --show-toplevel)"`에서 영문자·숫자·`-`·`_`가 아닌 문자를 `-`로 바꾼 값을 기본값으로 `<기본값> (Recommended)`를 보여 주고, 다른 이름은 직접 입력하게 한다. 바꾼 결과가 `-`와 `_`뿐이면 기본값 없이 입력받는다.
   2. 이름은 영문자, 숫자, `-`, `_`만 쓴다. Obsidian 태그와 파일 이름에 그대로 쓰이기 때문이다. 입력한 이름에 다른 문자가 있으면 다시 묻는다.
   3. 볼트 경로를 알고 있고 `<볼트>/wiki/entities/<이름>.md`가 이미 있으면 첫 몇 줄을 보여 주고 같은 프로젝트인지 묻는다. 디렉터리 이름이 같은 다른 저장소의 허브일 수 있기 때문이다. 다른 프로젝트라면 새 이름을 받는다.
   4. `T/rules/obsidian-vault.md`의 `<프로젝트>`를 모두 이름으로 바꿔 `.claude/rules/obsidian-vault.md`로 설치한다. 첫 줄 표식은 지우지 않는다. `doctor`가 이 표식을 읽는다. 파일이 이미 있으면 이름을 바꾼 템플릿과 비교해 "충돌 처리"를 따른다.
   5. `git rev-parse --git-path info/exclude`로 얻은 파일에 `/.claude/rules/obsidian-vault.md` 줄이 없으면 추가한다. 앞의 `/`는 저장소 루트의 그 파일만 가리키게 한다. 파일이나 상위 `info/` 디렉터리가 없으면 만든다. `.gitignore`와 달리 이 파일은 커밋되지 않으므로, 팀 저장소에 흔적을 남기지 않고 이 기기에서만 커밋을 막는다. 추가한 뒤 `git check-ignore -q .claude/rules/obsidian-vault.md`로 확인한다. `git ls-files`에 이미 이 파일이 있으면 제외 설정이 적용되지 않는다고 알리고 직접 확인하라고 안내한다.

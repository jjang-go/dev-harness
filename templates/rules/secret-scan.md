# 비밀값 커밋 방지 규칙

비밀값은 한 번 커밋되면 이력에 남고, 푸시된 뒤에는 지워도 이미 노출된 것으로 봐야 한다. 그래서 `pre-commit` 훅이 스테이징된 변경을 커밋 전에 검사한다. 커밋과 별개로 Claude가 비밀 파일을 읽지 못하게 하는 설정은 아래 "Claude 읽기 차단"에 있다.

## 검사 방식

| 대상 | 규칙과 예외를 두는 곳 | 검사 |
| --- | --- | --- |
| 비밀 파일(`.env`, `*.pem` 등) | 훅 옆의 `secret-files` (`.gitignore` 문법) | 항상 훅이 파일 이름으로 검사한다. gitleaks는 추가된 텍스트 줄만 보므로 빈 파일·바이너리·이름만 바뀐 파일을 놓치기 때문이다. |
| 비밀값(토큰, 키) | 저장소 루트의 `.gitleaks.toml` | gitleaks가 있으면 gitleaks 기본 규칙에 이 파일의 규칙을 더해 검사한다. 없으면 훅의 최소 내장 패턴으로만 검사하고 이 파일은 적용되지 않는다. 그래서 팀원 모두 아래 "gitleaks 설치"를 따른다. |

## gitleaks 설치

8.25 이상이 필요하다. 훅이 쓰는 `gitleaks git` 하위 명령은 8.19부터, `[[allowlists]]`는 8.25부터 있다. 더 낮은 버전이 설치돼 있으면 훅이 실행 오류로 모든 커밋을 막는다. 설치한 뒤 `gitleaks version`이 8.25 이상의 버전 번호를 보여 주는지 확인한다. 버전 번호 대신 다른 문구가 나오면(배포판 패키지 빌드) 버전을 알 수 없으므로 아래 방법으로 다시 설치한다.

| 환경 | 방법 |
| --- | --- |
| macOS, brew가 있는 Linux | `brew install gitleaks` |
| Arch Linux | `sudo pacman -S gitleaks` |
| Fedora | `sudo dnf install gitleaks` (오래된 릴리스는 8.25보다 낮으므로 버전을 확인한다) |
| Windows | `scoop install gitleaks` 또는 `choco install gitleaks`. 둘 다 없으면 릴리스 페이지에서 `windows_x64.zip`(ARM은 `windows_arm64.zip`)을 받아 `gitleaks.exe`를 `PATH`에 있는 폴더에 둔다. 아래 스크립트는 Windows에서 동작하지 않는다. |
| 그 밖의 Linux(Debian·Ubuntu 포함), brew 없는 macOS | 아래 공식 릴리스 바이너리. Debian·Ubuntu의 apt 패키지는 8.16이라 쓰지 않는다. |

공식 릴리스 바이너리는 최신 버전을 받아 체크섬을 확인한 뒤 `~/.local/bin`에 둔다. `~/.local/bin`이 `PATH`에 없으면 셸 설정에 추가한다.

```sh
(
  set -e
  sum() { if command -v sha256sum >/dev/null; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }
  V=$(curl -fsSL https://api.github.com/repos/gitleaks/gitleaks/releases/latest | sed -n 's/.*"tag_name": *"v\([^"]*\)".*/\1/p')
  [ -n "$V" ] || { echo "최신 버전 조회 실패(네트워크나 GitHub API 호출 한도)"; exit 1; }
  OS=$(uname -s | tr 'A-Z' 'a-z')
  case $(uname -m) in x86_64|amd64) ARCH=x64 ;; aarch64|arm64) ARCH=arm64 ;; armv7l) ARCH=armv7 ;; *) echo "지원하지 않는 CPU: $(uname -m)"; exit 1 ;; esac
  F=gitleaks_${V}_${OS}_${ARCH}.tar.gz
  D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
  cd "$D"
  curl -fsSLO "https://github.com/gitleaks/gitleaks/releases/download/v$V/$F"
  curl -fsSLO "https://github.com/gitleaks/gitleaks/releases/download/v$V/gitleaks_${V}_checksums.txt"
  line=$(grep " $F\$" "gitleaks_${V}_checksums.txt") || { echo "체크섬 목록에 $F 없음"; exit 1; }
  printf '%s\n' "$line" | sum -c -
  tar xzf "$F" gitleaks
  mkdir -p ~/.local/bin && mv gitleaks ~/.local/bin/
)
```

## 훅이 커밋을 막았을 때

- `git commit --no-verify`로 우회하지 않는다. 사용자가 명시적으로 요청할 때만 쓴다. 우회하면 막아야 할 비밀값까지 그대로 들어가기 때문이다. `commit-msg` 등 다른 훅에 막혔을 때도 같다.
- 찾은 파일·줄·규칙을 사용자에게 보고하고, 진짜 비밀인지 오탐인지 판단을 받는다.
- 진짜 비밀이면 스테이징을 풀고(`git restore --staged <파일>`) 환경 변수나 비밀 저장소로 옮긴다. 이미 푸시됐다면 지우는 것으로 끝나지 않으므로 값을 폐기·재발급해야 한다고 알린다.
- 오탐이면 아래 "예외 추가"를 따른다.

## 예외 추가

- 비밀 파일 오탐(예: 공개 인증서 `ca.pem`)은 `secret-files`에 `!ca.pem`처럼 `!`로 시작하는 줄을 더한다. 아래 "Claude 읽기 차단"의 "목록 맞추기"도 따른다.
- 한 줄짜리 비밀값 오탐은 그 줄 끝에 `gitleaks:allow` 주석을 단다. 예외가 코드 옆에 남아 리뷰에서 보인다.
- 경로 단위 비밀값 예외(예: 가짜 비밀값을 쓰는 테스트 데이터)는 `.gitleaks.toml`의 `[[allowlists]]`에 `paths`나 `regexes`로 추가한다. 특정 규칙에만 적용하려면 `targetRules`를 쓴다.
- 예외는 필요한 만큼만 좁게 건다. 넓은 경로나 정규식은 진짜 비밀까지 통과시킨다.

## 규칙 추가

- 비밀 파일: `secret-files`에 한 줄을 더한다. 같은 줄을 `.gitignore`에도 더해 애초에 스테이징되지 않게 한다. 아래 "Claude 읽기 차단"의 "목록 맞추기"도 따른다.
- 비밀값: `.gitleaks.toml`에 `[[rules]]` 블록을 더한다. `keywords`를 함께 적으면 검사가 빨라진다. 기본 규칙을 끄려면 `[extend]`의 `disabledRules`에 규칙 ID를 적는다.
- 추가한 뒤 해당 파일을 스테이징하고 훅을 직접 실행해(`.githooks/pre-commit`) 잡히는지 확인한다.

## Claude 읽기 차단

`.gitignore`와 커밋 훅은 git에만 적용되고, Claude가 파일을 읽는 것은 막지 못한다. 그래서 `.claude/settings.json`에 `secret-files`와 같은 목록으로 읽기 차단 규칙을 둔다. 이 파일을 커밋하면 팀원 모두에게 적용되고, 작업 공간을 신뢰하기 전에도 적용된다.

| 층 | 설정 | 막는 것 | 막지 못하는 것 |
| --- | --- | --- | --- |
| deny 규칙 | `permissions.deny`의 `Read(...)` | Read·Grep·Glob 도구, `cat .env`·`cp .env x`처럼 파일 이름이 드러난 명령, 같은 경로의 Edit·Write | `python3 -c "open('.env')"` 같은 스크립트의 직접 읽기, `grep -r 값 .`처럼 파일 이름을 적지 않는 명령, `sh -c 'cat .e*'` 같은 글롭 |
| 샌드박스 (선택) | `sandbox.enabled`, `sandbox.filesystem.denyRead` | 위에 더해, Bash 명령과 그 자식 프로세스의 OS 수준 읽기 | 훅, MCP 서버, 사용자가 입력창에서 `!` 접두어로 직접 실행한 셸 명령, `sandbox.excludedCommands`에 넣은 명령 |

- deny 규칙은 같은 경로의 편집도 막으므로, Claude는 `.env`를 만들거나 고치지 못한다. 필요하면 사용자가 직접 고친다.

### 샌드박스

샌드박스는 비밀 파일 읽기만 따로 막을 수 없고, 켜면 아래 제약이 함께 따라온다. 그래서 기본으로 켜지 않고, 간접 읽기까지 막아야 하는 프로젝트에서만 켠다.

| 항목 | 켰을 때 |
| --- | --- |
| 쓰기 | 작업 디렉터리와 임시 폴더(`$TMPDIR`) 밖에는 쓸 수 없다. 작업 디렉터리 안이라도 `.git/config`, `.git/hooks`에는 쓰기가 실패할 수 있다. |
| 네트워크 | 허용 목록(`sandbox.network.allowedDomains`)에 없는 호스트는 승인을 묻거나 막는다. macOS에서는 허용한 호스트라도 TLS 인증서를 검증하는 시스템 서비스가 막혀 `curl`, `gh` 등이 인증서 오류로 실패할 수 있다. |
| 자격 증명 | `~/.ssh`, `~/.aws` 등은 샌드박스 안 명령에서 기본으로 숨겨진다. |
| 플랫폼 | macOS는 그대로 쓴다. Linux·WSL2는 `bubblewrap`과 `socat`이 필요하고(Debian·Ubuntu: `sudo apt-get install bubblewrap socat`), 없으면 샌드박스 없이 조용히 실행된다. native Windows는 지원하지 않아 deny 규칙만 적용된다. |
| 재시도 | `sandbox.allowUnsandboxedCommands: false`로 둔다. 기본값이면 막힌 명령을 Claude가 샌드박스 밖에서 다시 실행할 수 있어 차단이 우회된다. 이 값 때문에 샌드박스에서 실패한 명령은 밖에서 다시 실행되지 않는다. |
| 적용 시점 | 설정을 바꾼 뒤 Claude Code를 다시 시작한다. |

- 막힌 명령을 풀어야 하면 쓰기는 `sandbox.filesystem.allowWrite`에, 호스트는 `sandbox.network.allowedDomains`에 필요한 만큼만 더한다. `sandbox.excludedCommands`에 넣은 명령은 샌드박스 밖에서 실행되어 비밀 파일도 읽을 수 있으므로, 넣기 전에 그 점을 감안한다.
- deny 규칙도 샌드박스에 자동으로 더해지지만, 확인한 범위에서는 루트의 파일만 막고 하위 디렉터리의 비밀 파일(예: `sub/.env`)은 막지 못했다. 그래서 `denyRead`를 따로 적는다. 중복처럼 보여도 지우지 않는다.

### 목록 맞추기

원본은 `secret-files` 하나다. 이 파일을 고치면 아래 표대로 설정도 맞춘다. `/dev-harness:setup`을 다시 실행하면 빠진 항목을 채우고, `/dev-harness:doctor`가 어긋난 항목을 알려 준다.

| `secret-files` 줄 | `permissions.deny` | 샌드박스를 켰다면 |
| --- | --- | --- |
| `P` | `Read(P)` | `sandbox.filesystem.denyRead`에 아래 경로 |
| `!P` | `Read(!P)` | `sandbox.filesystem.allowRead`에 `!`를 뗀 `P`의 아래 경로 |

- 순서: `!` 예외는 같은 목록에서 앞에 있는 규칙에만 적용된다. 그래서 `Read(!P)`는 모든 긍정 `Read(` 항목보다 뒤에 둔다.
- deny 규칙은 gitignore 문법을 그대로 따르므로 `P`를 고치지 않고 옮긴다.
- 샌드박스 경로는 gitignore 문법이 아니므로 아래처럼 바꾼다. 끝의 `/`는 먼저 뗀다.
  - 남은 패턴에 `/`가 없으면(예: `.env`, `*.pem`) 모든 깊이를 덮도록 `./P`와 `./**/P` 두 항목으로 적는다.
  - `/`가 있으면(예: `/secrets`, `config/key.json`) 루트 기준이므로 앞의 `/`를 뗀 `./P` 하나로 적는다.

### 차단이 막았을 때

- Claude는 비밀 파일을 다른 방법(스크립트, 복사, 글롭)으로 읽으려고 하지 않는다. 값이 필요하면 사용자에게 직접 확인해 달라고 요청한다.
- 차단 대상이 아닌 파일(예: 공개 인증서)이 막히면 위 "예외 추가"처럼 `secret-files`에 예외를 더하고 목록을 맞춘다.

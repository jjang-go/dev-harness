---
name: update
description: dev-harness가 기기 전역에 설치한 도구(하네스 플러그인, security-audit, ~/.claude 복사본, omc·codegraph CLI)의 갱신 상태를 확인하고, 사용자가 고른 것만 갱신한다. `/dev-harness:update`로 직접 실행한다.
disable-model-invocation: true
---

# dev-harness update

setup이 기기 전역에 설치한 도구의 갱신 상태를 보여 주고, 사용자가 고른 것만 갱신한다. 선택이 필요한 지점에서는 항상 `AskUserQuestion`으로 묻고, 권장안이 있으면 첫 번째 선택지에 `(Recommended)`를 붙인다.

- 질문, 진행 중 설명, 마지막 보고는 모두 한국어로 쓴다. 명령, 경로, 설정 키, 오류 원문은 그대로 둔다. 도구를 호출하기 전에 쓰는 한 줄짜리 진행 설명도 여기에 들어간다. 다루는 명령과 도구 이름이 영어라서 이런 짧은 설명이 영어로 나오기 쉽다(예: "Installing the OMC and harness plugins first." 대신 "OMC와 harness 플러그인을 먼저 설치합니다.").
- 프로젝트에 설치한 규칙·훅·템플릿은 다루지 않는다. 그것은 프로젝트마다 커밋되는 파일이라 `/dev-harness:setup`을 다시 실행해 "충돌 처리"로 고른다.
- setup 단계를 이름으로 가리키면(예: "세션 도구 단계") `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md`의 순서표에서 그 단계 파일을 찾아 해당 부분을 읽는다. "충돌 처리"와 "플러그인 층 공통 절차"도 그 파일에 있다.
- 갱신이 실패하면 다른 방법으로 자동으로 바꾸지 말고 오류를 보고한 뒤 다음 항목으로 간다. 사용자가 승인한 것은 보여 준 명령뿐이기 때문이다.

## 1. 상태 수집

아래 세 가지를 한 번의 Bash 호출로 실행한다. 없는 명령은 건너뛴다.

```sh
command -v node >/dev/null && node "${CLAUDE_PLUGIN_ROOT}/hooks/update-check.js" --report
command -v omc >/dev/null && omc update --check
command -v codegraph >/dev/null && codegraph upgrade --check
```

`node`가 없으면 `--report`를 쓸 수 없다. 그렇다고 알리고, 아래 표에서 `omc`·`codegraph` 행과, `claude plugin list --json`으로 본 플러그인 버전만 다룬다.

`--report` 출력의 뜻은 다음과 같다.

| 키 | 뜻 |
| --- | --- |
| `loaded`, `market` | 이 세션에 로드된 dev-harness 버전과 로컬 마켓 사본의 버전. `loaded`가 더 낮으면 이 프로젝트에 project·local 범위로 설치된 낡은 dev-harness가 로드된 것이다. |
| `blocked` | 모든 마켓의 자동 갱신을 끄는 환경 변수 이름. 없으면 `null`이다. |
| `failed` | 원격 조회에 실패한 것이 있으면 `true`. 그 항목은 갱신 여부를 알 수 없다고 보고한다. |
| `markets[]` | setup 자동 갱신 단계 표의 마켓 중 등록된 것. `autoUpdate`가 `false`일 때만 `local`(로컬 사본 커밋)과 `remote`(원격 최신 커밋)를 조회하고, 둘이 다르면 `behind`가 `true`다. |
| `securityAudit` | `installed`, 그리고 설치 커밋 기록(`.dev-harness-source`)이 있으면 `commit`, `remote`, `behind`. 설치돼 있는데 `commit`이 없으면 기록 없이 설치된 것이다. |
| `changedCopies[]` | setup이 `~/.claude`에 복사한 파일 중 지금 템플릿과 다른 것. 템플릿이 바뀌었거나 사용자가 고쳤을 수 있다. |

## 2. 보고

아래 표로 보여 준다. 갱신할 것이 없으면 그렇다고 알리고 끝낸다.

| 항목 | 갱신이 있는 경우 | 갱신 방법 |
| --- | --- | --- |
| 하네스 플러그인(마켓별) | `behind`가 `true` | 4번 "플러그인" |
| 이 프로젝트의 dev-harness | `loaded` < `market` | 4번 "플러그인"의 범위 지정 갱신 |
| security-audit | `behind`가 `true`, 또는 설치돼 있는데 `commit`이 없음 | 4번 "security-audit" |
| `~/.claude` 복사본 | `changedCopies`에 항목이 있음 | 4번 "복사본" |
| `omc` CLI | `omc update --check`가 새 버전을 알림 | `omc update` |
| `codegraph` CLI | `codegraph upgrade --check`가 새 버전을 알림 | `codegraph upgrade` |

- 자동 갱신이 켜진 마켓은 "자동 갱신 켜짐"으로 적는다. Claude Code가 갱신하므로 갱신 대상에 넣지 않는다.
- `blocked`가 있으면 그 변수 때문에 자동 갱신이 모두 꺼져 있다고 알리고, `FORCE_AUTOUPDATE_PLUGINS=1`로 플러그인 자동 갱신만 다시 켤 수 있다고 덧붙인다.

## 3. 선택

갱신이 있는 항목을 여러 개 고르게 한다(`multiSelect`). 각 선택지에는 현재와 최신 상태, 실행할 명령을 적는다. 복사본은 사용자가 고친 파일일 수 있으므로, 선택지 설명에 4번에서 파일마다 차이를 보여 주고 다시 묻는다고 적는다.

## 4. 갱신

고른 것만 표의 순서대로 실행한다.

- **플러그인**: `claude plugin marketplace update <마켓>`으로 로컬 사본을 갱신한 뒤, 그 마켓에서 설치한 플러그인을 "플러그인 층 공통 절차" 1번 기준으로 찾아 `claude plugin update <id> --scope <scope>`를 실행한다. 이 프로젝트의 낡은 dev-harness는 그 항목의 범위(`project`나 `local`)로 실행한다. 갱신한 마켓의 자동 갱신이 꺼져 있으면, setup 자동 갱신 단계 4·5번대로 켤지 한 번 묻는다.
- **security-audit**: 설치된 폴더를 지우지 않고 바꾼다. 아래 명령은 새 원본을 `~/.claude` 안의 임시 폴더에 준비한 뒤 기존 폴더와 바꾸고, 바꾸다 실패하면 기존 폴더를 되돌린다. 임시 폴더를 같은 파일시스템에 두어야 `mv`가 한 번에 끝나기 때문이다. 되돌리기도 실패하면 기존 폴더가 남은 경로를 출력하므로 그대로 보고한다. 설치 폴더 안에서 직접 고친 내용은 사라진다고 먼저 알린다.

  ```sh
  (
    set -e
    T=~/.claude/skills/security-audit
    D=$(mktemp -d ~/.claude/.dev-harness-update.XXXXXX); trap 'rm -rf "$D"' EXIT
    git clone --depth 1 https://github.com/cloudflare/security-audit-skill.git "$D/src"
    cp -RL "$D/src/skills/security-audit" "$D/stage"
    cp "$D/src/LICENSE" "$D/stage/LICENSE"
    C=$(git -C "$D/src" rev-parse HEAD)
    printf 'https://github.com/cloudflare/security-audit-skill.git %s\n' "$C" > "$D/stage/.dev-harness-source"
    mv "$T" "$D/old"
    mv "$D/stage" "$T" || { mv "$D/old" "$T" || { trap - EXIT; echo "되돌리기 실패: 기존 설치는 $D/old 에 남아 있음"; }; exit 1; }
    git -C "$D/src" log -1 --format='%h %cs'
  )
  ```

- **복사본**: 파일마다 그 파일을 설치한 setup 단계(세션 도구 단계의 설치 표, codegraph 단계의 한국어 질의 규칙)의 원본과 설치 위치를 찾아 "충돌 처리"를 따른다. `~/.claude/scripts/` 아래 파일은 세션 도구 단계 3번처럼 한 묶음으로 다룬다.
- **CLI**: 표의 명령을 그대로 실행한다.

## 5. 확인과 보고

- `--report`와 확인 명령을 다시 실행해 고른 항목이 갱신됐는지 보고, 갱신한 것, 실패한 것, 고르지 않은 것을 나눠 알린다.
- 플러그인을 갱신했다면 `/reload-plugins`를 실행하거나 Claude Code를 다시 시작해야 새 버전이 쓰인다고 알린다.
- 복사본이나 security-audit를 갱신했다면 새 세션부터 적용된다고 알린다.

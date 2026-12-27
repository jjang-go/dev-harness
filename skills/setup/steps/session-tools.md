# 세션 도구

세션 사이에 작업 맥락을 잇는 도구 세 가지(MIT 라이선스)를 기기 전역 `~/.claude/`에 설치한다. 세 가지 모두 프로젝트가 아니라 사용자의 작업 방식에 속하고, 세션 파일도 전역 `~/.claude/session-data/`에 쌓이기 때문이다.

- `/save-session`: 지금 세션에서 한 일, 통한 방법과 실패한 방법, 다음 단계를 `~/.claude/session-data/`에 날짜별 파일로 저장한다. 자동으로 저장하지 않으므로 직접 실행한다. 대화 내용을 요약한 평문 파일이므로 비밀값을 다룬 세션이면 저장한 내용을 확인한다.
- `/resume-session`: 저장한 세션 파일을 읽고 이어서 작업할 수 있게 상황을 정리해 보여 준다.
- `strategic-compact`: Edit·Write 직전에 실행되는 훅이 컨텍스트 크기와 도구 호출 횟수를 보고, 작업 단계가 바뀌는 지점에서 `/compact`를 제안한다. 언제 압축할지 판단하는 기준은 같은 이름의 스킬에 있다. 훅은 `node`로 실행되므로 Node.js 18 이상이 필요하다.
- 세션 연계 훅: 위 도구를 쓰는 시점에 Claude가 할 일을 알려 주는 dev-harness 훅이다. 파일을 쓰지 않고 지시만 넣으며, Node.js 18 이상이 필요하다.
  - `/save-session` 뒤: 이 프로젝트에 claude-obsidian 단계의 `.claude/rules/obsidian-vault.md`가 있고 볼트를 읽을 수 있으면, 다시 쓸 만한 결정·교훈을 `/claude-obsidian:save`로 볼트에 저장할지 묻게 한다. 저장은 여전히 사용자가 승인해야 한다. 볼트를 읽을 수 없으면 그 사실만 알리게 한다.
  - 인자 없는 `/resume-session`: 세션 파일의 `**Project:**`가 지금 저장소를 가리키는 파일만 후보로 삼게 한다. 세션 파일은 모든 프로젝트가 한 폴더에 쌓으므로, 그대로 두면 다른 프로젝트의 최근 세션을 불러올 수 있기 때문이다. 볼트가 연결돼 있으면 프로젝트 허브도 읽기 전용으로 함께 보게 한다.
  - strategic-compact 스킬을 쓸 때와 컨텍스트 압축 직후: `/compact` 전에 `/save-session`을 먼저 권하게 하고, 압축 뒤에는 오늘 이 저장소의 세션 파일이 없을 때만 저장을 권하게 한다. 압축 요약은 세부 사항을 잃지만 세션 파일은 다음 세션에서 다시 읽을 수 있기 때문이다. Edit·Write 직전에 나오는 `/compact` 제안은 원본 훅이 내보내므로 바뀌지 않는다.

| 원본 | 설치 위치 |
| --- | --- |
| `T/session-tools/commands/save-session.md` | `~/.claude/commands/save-session.md` |
| `T/session-tools/commands/resume-session.md` | `~/.claude/commands/resume-session.md` |
| `T/session-tools/skills/strategic-compact/SKILL.md` | `~/.claude/skills/strategic-compact/SKILL.md` |
| `T/session-tools/scripts/` (`hooks/suggest-compact.js`, `lib/*.js`) | `~/.claude/scripts/` |
| `T/session-link/session-link.js` | `~/.claude/scripts/hooks/dev-harness-session-link.js` |

oh-my-claudecode 단계까지 끝낸 뒤 진행한다. 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다.

훅이 어느 도구에 걸리는지는 `hooks.PreToolUse`의 각 항목에서 `matcher`가 비었거나 `*`이거나, 정규식으로 도구 이름(`Edit`, `Write`) 전체와 맞으면 그 도구에 걸린다고 본다. 그 항목의 `hooks` 중 `command`에 `scripts/hooks/suggest-compact.js`가 들어 있는 것을 이 훅으로 본다. 세션 연계 훅은 `command`에 `scripts/hooks/dev-harness-session-link.js`가 들어 있는 것으로 보고, 아래 세 곳에 걸려 있어야 한다. `matcher`는 같은 방식으로 맞춰 본다. doctor도 이 기준을 쓴다.

| 이벤트 | 맞아야 하는 `matcher` 값 |
| --- | --- |
| `hooks.UserPromptSubmit` | 없음(이 이벤트는 `matcher`를 쓰지 않는다) |
| `hooks.PreToolUse` | `Skill` |
| `hooks.SessionStart` | `compact` |

1. **겹침 확인**: "플러그인 층 공통 절차" 1번 기준으로 `id`가 `ecc@`로 시작하고 `enabled`가 `true`인 항목을 찾는다. 있으면 그 플러그인이 같은 훅을 이미 실행한다고 알리고 2번 선택지에서 strategic-compact를 뺀다. 함께 설치하면 제안이 두 번씩 나오기 때문이다. 그 플러그인의 명령은 `/ecc:` 아래에 있어 이름이 겹치지 않으므로 나머지 두 가지는 그대로 묻는다.
2. **선택**: 먼저 세 가지가 이미 설치돼 있는지 본다. 위 표의 설치 위치에 `save-session.md`, `resume-session.md`가 있으면 그 명령이, `skills/strategic-compact/SKILL.md`와 `scripts/hooks/suggest-compact.js`가 모두 있으면 strategic-compact가 설치된 것이다. 세션 연계 훅은 `~/.claude/scripts/hooks/dev-harness-session-link.js`가 있고 위 세 곳에 모두 걸려 있으면 설치된 것이다. 설치된 것은 알리기만 하고 선택지에서 뺀다. 이미 쓰고 있는 도구의 설치 여부를 다시 묻지 않기 위해서다. 남은 것이 없으면 질문 없이 3번으로 간다. 남은 것은 설명하고 설치할 것을 여러 개 고르게 한다(`multiSelect`). 세션 연계 훅은 나머지 세 가지를 쓸 때 동작하므로 `(Recommended)`를 붙인다. 다만 세 가지 중 이미 설치된 것이 없고 이번에도 하나도 고르지 않았다면, 연계 훅만 골랐더라도 설치하지 않고 그 이유를 알린다. 질문에는 `~/.claude/` 아래에 생기는 파일과, strategic-compact나 세션 연계 훅을 고르면 `~/.claude/settings.json`에 훅이 더해진다는 점을 함께 적는다. 아무것도 고르지 않았고 이미 설치된 것도 없으면 이 단계를 끝낸다.
3. **복사**: 고른 것과 이미 설치된 것의 파일을 위 표대로 복사한다. 이미 있으면 "충돌 처리"를 따르므로, 이미 설치된 것은 내용이 템플릿과 다를 때만 갱신할지 묻게 된다. 다른 파일은 `~/.claude` 경로로 보여 준다. `scripts/`는 파일끼리 서로 불러 쓰므로 한 묶음으로 다룬다.
   - 이미 있는 파일 중 다른 것이 하나라도 있으면 목록과 차이를 함께 보여 주고 묶음 전체를 `덮어쓰기` / `건너뛰기`로 한 번만 묻는다. `건너뛰기`면 묶음의 어떤 파일도 복사하지 않는다(없던 파일도 포함). 일부만 바꾸면 버전이 섞여 훅이 실패할 수 있기 때문이다.
   - 세션 연계 훅 파일은 `lib/`를 쓰지 않으므로 이 묶음에 넣지 않고 따로 "충돌 처리"를 따른다.
   - `~/.claude/scripts/` 아래에 위 표에 없는 `.js` 파일이 있으면, 다른 훅이 같은 `lib/` 파일을 불러 쓰고 있을 수 있다고 알리고 `건너뛰기 (Recommended)`를 첫 선택지로 둔다. 덮어쓰면 그 훅들이 다른 버전의 `lib/`를 불러 실패할 수 있기 때문이다.
   - 복사했다면 `suggest-compact.js`와 `dev-harness-session-link.js`에 실행 권한을 준다.
4. **Node.js 확인**: strategic-compact나 세션 연계 훅을 골랐거나 이미 설치돼 있을 때만 한다. 확인 기준은 18 이상이다.
   - native Windows면 Node.js를 확인하지 않고 훅 등록을 건너뛴다. 훅 명령의 `$HOME`이 이 환경에서 풀리는지 확인하지 않았기 때문이다. 스킬과 `scripts/`는 그대로 둔다.
   - `command -v node`와 `node --version`을 본다. oh-my-claudecode 단계의 Node 층에서 `NODE_DIR`를 기록했다면 그 디렉터리의 `node`를 본다. 18 이상이면 5번 훅 등록으로 간다.
   - 없거나 18보다 낮은데 oh-my-claudecode 단계의 Node 층에서 이미 설치를 거절했거나 설치에 실패했다면 다시 묻지 않는다. 훅 등록만 건너뛰고, Node.js를 설치한 뒤 setup을 다시 실행하면 훅을 등록한다고 마무리에서 알린다.
   - oh-my-claudecode 단계의 Node 층을 거치지 않았다면(그 단계에서 플러그인 설치를 거절한 경우 등) 그 Node 층의 설치 절차(1~5)를 따른다. 계열은 그 절차대로 고르고(지원 중인 최신 LTS), 설치 뒤 확인 기준만 그 Node 층의 기준 대신 이 단계의 기준으로 읽는다. 질문에는 OMC 대신 strategic-compact 훅이나 세션 연계 훅에 Node.js가 필요하다고 적는다. 그 Node 층의 `끄기`/`켜 두기` 질문은 OMC 플러그인에 대한 것이므로 하지 않는다. 설치하지 않았거나 설치하지 못했으면 바로 위 항목처럼 훅 등록만 건너뛴다. 훅이 등록된 채 `node`가 없으면 Edit·Write를 할 때마다(세션 연계 훅은 프롬프트를 보낼 때마다) 훅 오류가 나기 때문이다.
5. **훅 등록**: `~/.claude/settings.json`을 읽는다. JSON으로 읽을 수 없으면 고치지 말고 그렇다고 보고한 뒤 등록을 건너뛴다.
   - 위 기준으로 `Edit`와 `Write`에 각각 이 훅이 걸려 있는지 본다. 둘 다 걸려 있으면 이미 등록된 것이므로 더하지 않는다. 기존 수동 설치처럼 `Edit`·`Write` 항목이 따로 있어도 도구마다 한 번씩 실행되므로 정상이다.
   - 둘 다 없으면 아래 항목을 `hooks.PreToolUse` 끝에 더한다. 하나만 걸려 있으면 같은 항목에서 `matcher`를 빠진 도구 이름 하나로 바꿔 더한다.
   - 한 도구에 이 훅이 `command` 문자열이 서로 다른 채로 두 번 이상 걸려 있으면 제안이 두 번씩 나온다고 알리고 목록을 보여 준다. 문자열이 같은 훅은 Claude Code가 한 번만 실행한다.
   - 다른 키와 기존 훅은 건드리지 않고, 파일이 없으면 이 훅만 담아 만든다.

   ```json
   { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node \"$HOME/.claude/scripts/hooks/suggest-compact.js\"" }] }
   ```

   - 세션 연계 훅을 골랐거나 이미 설치돼 있으면, 위 기준표의 세 곳 중 이 훅이 걸려 있지 않은 곳마다 아래 항목을 그 이벤트 배열 끝에 더한다. 이벤트 배열이 없으면 만든다. 한 곳에 `command` 문자열이 서로 다른 이 훅이 두 번 이상 걸려 있으면 지시가 두 번씩 들어간다고 알리고 목록을 보여 준다.

   | 이벤트 | 더할 항목 |
   | --- | --- |
   | `UserPromptSubmit` | `{ "hooks": [{ "type": "command", "command": "node \"$HOME/.claude/scripts/hooks/dev-harness-session-link.js\"" }] }` |
   | `PreToolUse` | `{ "matcher": "Skill", "hooks": [{ "type": "command", "command": "node \"$HOME/.claude/scripts/hooks/dev-harness-session-link.js\"" }] }` |
   | `SessionStart` | `{ "matcher": "compact", "hooks": [{ "type": "command", "command": "node \"$HOME/.claude/scripts/hooks/dev-harness-session-link.js\"" }] }` |

6. **확인**: 바꾼 설정 파일을 다시 읽어 JSON이 깨지지 않았는지 본다. 훅을 등록했거나 이미 등록돼 있었다면 아래 명령을 한 번의 Bash 호출로 실행해 종료 코드가 0인지 본다. 시험 실행이 남긴 임시 카운터 파일도 함께 지운다. `NODE_DIR`를 기록했다면 첫 줄 앞에 `export PATH="<NODE_DIR>:$PATH";`를 붙여 두 줄 모두 같은 `node`로 실행한다.

   ```sh
   echo '{"session_id":"dev-harness-check","tool_name":"Edit"}' | node "$HOME/.claude/scripts/hooks/suggest-compact.js"; echo "exit=$?"
   rm -f "$(node -p 'require("os").tmpdir()')/claude-tool-count-dev-harness-check"
   ```

   세션 연계 훅을 등록했거나 이미 등록돼 있었다면 아래 명령도 실행해 종료 코드가 0이고 출력에 `additionalContext`가 있는지 본다. `NODE_DIR`를 기록했다면 같은 방법으로 앞에 붙인다.

   ```sh
   echo '{"hook_event_name":"PreToolUse","tool_name":"Skill","tool_input":{"skill":"strategic-compact"}}' | node "$HOME/.claude/scripts/hooks/dev-harness-session-link.js"; echo " exit=$?"
   ```

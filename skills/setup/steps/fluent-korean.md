# fluent-korean 출력 스타일

fluent-korean은 Claude가 조사·어미를 빠뜨리지 않고 의미가 분명한 한국어를 쓰게 하는 출력 스타일 플러그인이다. 스타일이 두 가지다.

- `fluent-korean:fluent-korean`: Claude Code의 코딩 지침을 유지한다. 코드를 다루는 프로젝트용이다.
- `fluent-korean:fluent-korean-not-coding`: 코딩 지침을 뺀다. 코드를 고치지 않는 작업용이다.

전역(`~/.claude/settings.json`)에는 not-coding을 두고, 개발 프로젝트에서만 프로젝트 설정으로 코딩용을 덮어쓰는 구성을 권장한다. 설정은 local → project → user 순으로 우선하므로 프로젝트 값이 전역 값을 이긴다. 개발 프로젝트에 전역 not-coding이 그대로 적용되면 코딩 지침이 빠진 채 코드를 고치게 된다.

`outputStyle` 값은 `<플러그인>:<스타일>` 형식이고 대소문자를 구분한다. 스타일 이름과 정확히 맞지 않으면 경고 없이 기본 스타일이 적용되므로 위 두 값을 그대로 쓴다.

security-audit 단계까지 끝낸 뒤 진행한다. 플러그인 층 → 전역 층 → 프로젝트 층 순서로 본다. 플러그인 층과 전역 층은 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다. 설정 파일을 바꿀 때는 다른 키를 건드리지 않고 `outputStyle`만 추가하거나 바꾼다. 파일이 없으면 `outputStyle` 하나만 담아 만든다. 파일이 있는데 JSON으로 읽을 수 없으면 고치거나 새로 쓰지 말고 그렇다고 보고한 뒤 그 파일은 건너뛴다. 새로 쓰면 다른 설정이 사라지기 때문이다.

1. **플러그인 층**: "플러그인 층 공통 절차"를 따른다. 플러그인 없이 스타일 값만 넣으면 기본 스타일이 적용될 뿐이다.
   - `id` 접두어: `fluent-korean@`
   - 마켓: 이름 `fluent-korean`, 추가 명령 `claude plugin marketplace add snflkd/fluent-korean`
   - 설치 명령: `claude plugin install fluent-korean@fluent-korean --scope user`
   - 없을 때 덧붙일 설명: 위 설명과 함께, 스타일 지침이 시스템 프롬프트에 붙어 입력 토큰이 늘어난다는 점을 알린다.
   - project·local 범위뿐일 때의 영향: 다음 층의 전역 스타일이 다른 프로젝트에서는 경고 없이 기본 스타일로 적용된다.
2. **전역 층**: `~/.claude/settings.json`의 `outputStyle`을 읽는다.
   - `fluent-korean:fluent-korean-not-coding`이면 다음 층으로 간다.
   - 없거나 다른 값이면 현재 값을 보여 주고 `not-coding으로 설정 (Recommended)` / `그대로 두기`를 묻는다. 다른 값이 있었다면, 바꾸면 모든 프로젝트의 기본 응답 스타일이 바뀐다고 알린다.
3. **프로젝트 층**: 개발 프로젝트인지 정한다.
   - "개발 프로젝트 판정"의 감지 기준으로 감지한 근거를 보여 주고 `개발 프로젝트다` / `개발 프로젝트가 아니다`를 묻는다. 감지되면 `개발 프로젝트다 (Recommended)`를 첫 선택지로 두고, 감지되지 않으면 권장안 없이 묻는다. 이 답에 따라 codegraph 단계의 인덱싱을 권장할지도 정해진다고 질문에 함께 알린다.
   - 개발 프로젝트가 아니면 프로젝트 설정을 바꾸지 않는다. 전역 값이 적용된다.
   - 개발 프로젝트이면 `.claude/settings.local.json`, `.claude/settings.json` 순으로 처음 나오는 `outputStyle`을 본다. 이 값이 이 프로젝트에 실제로 적용된다. 이미 `fluent-korean:fluent-korean`이면 어느 파일인지 알리고 이 층을 끝낸다.
   - 아니면 두 파일의 현재 `outputStyle`을 보여 주고 `fluent-korean:fluent-korean`을 어디에 넣을지 묻는다.
     - `local (Recommended)`: `.claude/settings.local.json`. 나에게만 적용되고 커밋되지 않는다.
     - `project`: `.claude/settings.json`. 커밋하면 팀 전체에 적용된다. 플러그인이 없는 팀원에게는 경고 없이 기본 스타일이 적용된다.
     - `설정 안 함`
   - `project`를 골랐는데 `.claude/settings.local.json`에 다른 `outputStyle`이 있으면 local 값이 project 값을 가린다고 알리고, local 값을 지울지 묻는다.
   - `local`을 골랐으면 `git check-ignore -q .claude/settings.local.json`으로 커밋에서 빠지는지 확인한다. 빠지지 않으면 `.gitignore`에 `.claude/settings.local.json` 줄을 추가할지 묻는다(`.gitignore`가 없으면 만든다). 개인 설정이 커밋되지 않게 하려는 것이다. 이미 추적 중인 파일은 `.gitignore`로 빠지지 않으므로, `git ls-files`에 이 파일이 있으면 그렇다고 알리고 직접 확인하라고 안내한다.
4. 바꾼 설정 파일을 다시 읽어 `outputStyle` 값이 들어갔고 JSON이 깨지지 않았는지 확인한다.

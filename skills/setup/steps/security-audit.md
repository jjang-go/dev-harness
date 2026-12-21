# security-audit

security-audit(MIT 라이선스)는 Claude를 보안 감사자로 쓰게 하는 스킬이다. 보안 질문과 부분 검토에 답하고, 요청하면 코드베이스 전체 감사, 변경 하나의 보안 리뷰(diff 리뷰), 위협 모델 문서 작성을 한다. 전체 감사는 여러 서브에이전트가 단위별로 코드를 읽고 찾은 결함을 다른 에이전트가 다시 확인하는 방식이라 시간과 비용이 크다. 여러 프로젝트에서 쓰는 도구이고 원본이 감사 대상 저장소 밖에서 에이전트를 시작하라고 권하므로, 기기 전역 `~/.claude/skills/security-audit/`에 설치한다.

원본은 `https://github.com/cloudflare/security-audit-skill`의 `skills/security-audit` 디렉터리다. 자주 갱신되므로 하네스에 사본을 두지 않고, 설치할 때마다 그 시점의 최신 커밋을 받아 복사한다.

harness 단계까지 끝낸 뒤 진행한다. 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다.

1. **설치 확인**: `~/.claude/skills/security-audit/SKILL.md`가 있으면 이미 설치된 것이다. 설치돼 있다고 알리고 3번으로 간다. 아래 설치 명령은 모든 파일을 임시 폴더에서 준비한 뒤 한 번에 옮기므로, `SKILL.md`가 있으면 설치가 끝까지 된 것이다.
2. **설치**: native Windows면 아래 명령을 이 환경에서 확인하지 않았으므로 실행하지 않는다. 원본 README의 설치 방법을 안내하고 이 단계를 끝낸다. 그 밖에는 아래를 설명한 뒤 `설치 (Recommended)` / `설치 안 함`을 묻는다. 실행할 명령도 질문에 함께 보여 준다.
   - 스킬 설명이 보안 질문 전반에 맞춰 넓게 쓰여 있어, 보안 관련 요청에 이 스킬이 자동으로 쓰일 수 있다.
   - 원본 README의 측정값으로, 중간 규모 저장소의 전체 감사는 reasoning effort `medium`에서 1~2.5시간, 모델 사용료 17~51달러 정도가 든다. effort를 `high`로 올리면 더 든다. 감사를 시작하기 전에 계획과 비용을 보여 주고 묻는다.
   - 신뢰하지 못하는 코드를 읽으며 명령을 실행할 수 있으므로, 원본은 일회용 컨테이너나 VM에서 실행하라고 권한다.
   - 감사 스크립트에는 Node.js 18 이상과 git이 필요하다.
   - 설치할 때 그 시점의 최신 커밋을 받아 그대로 설치하고, 자동으로 갱신되지 않는다. 설치하면 새 세션부터 쓸 수 있다.

   설치는 한 번의 Bash 호출로 실행한다. 링크를 따라 실제 파일로 복사하는(`cp -RL`) 것은 원본이 요구하는 방식이다. 링크로 두면 감사 도중 원본이 바뀌어 두 버전이 섞일 수 있기 때문이다. MIT 라이선스는 사본에 고지를 함께 두라고 요구하므로 `LICENSE`도 같은 폴더에 복사한다. 임시 폴더에서 모두 준비한 뒤 `mv`로 옮기므로, 중간에 실패해도 설치 위치에는 아무것도 남지 않는다.

   ```sh
   (
     set -e
     T=~/.claude/skills/security-audit
     if [ -e "$T" ] || [ -L "$T" ]; then echo "$T 가 이미 있음(SKILL.md 없음)"; exit 1; fi
     D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
     git clone --depth 1 https://github.com/cloudflare/security-audit-skill.git "$D/src"
     cp -RL "$D/src/skills/security-audit" "$D/stage"
     cp "$D/src/LICENSE" "$D/stage/LICENSE"
     C=$(git -C "$D/src" rev-parse HEAD)
     printf 'https://github.com/cloudflare/security-audit-skill.git %s\n' "$C" > "$D/stage/.dev-harness-source"
     mkdir -p ~/.claude/skills
     mv "$D/stage" "$T"
     git -C "$D/src" log -1 --format='%h %cs'
   )
   ls ~/.claude/skills/security-audit/SKILL.md
   ```

   - 실패하면 오류를 보고하고 이 단계를 끝낸다. `SKILL.md` 없이 `~/.claude/skills/security-audit`가 이미 있어 멈췄다면, 그 경로를 확인해 지운 뒤 setup을 다시 실행하라고 안내한다.
   - 출력된 커밋과 날짜를 기록해 마무리에서 알린다.
   - `.dev-harness-source`에는 원본 저장소 주소와 설치한 커밋이 한 줄로 들어간다. dev-harness의 갱신 확인이 원격 최신 커밋과 비교하는 데 쓰므로 지우지 않는다.
3. **Node.js 확인**: 설치했거나 이미 설치돼 있을 때 `node --version`을 본다. oh-my-claudecode 단계의 Node 층에서 `NODE_DIR`를 기록했다면 그 디렉터리의 `node`를 본다. 없거나 18보다 낮으면 따로 설치하지 않고 마무리에서 알린다. 보안 질문과 부분 검토는 스크립트 없이도 동작하므로, 이 스킬만을 위해 Node.js 설치를 묻지는 않는다.

**갱신**: 이 스킬은 플러그인이 아니라서 자동으로 갱신되지 않는다. dev-harness가 새 커밋을 알리면 `/dev-harness:update`로 갱신한다.

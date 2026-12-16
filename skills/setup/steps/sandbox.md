# 샌드박스 적용

공통 설치 단계의 "Claude 읽기 차단"에서 샌드박스를 켜기로 했거나, 이미 켜져 있어 2·3번만 하기로 기록했을 때만 진행한다. 이미 켜져 있던 경우는 1번을 건너뛰고 기록한 파일을 대상으로 한다.

1. 대상은 `나만 켜기`면 `.claude/settings.local.json`, `팀 전체 켜기`면 `.claude/settings.json`이다. `.claude/settings.local.json`이면 fluent-korean 단계 프로젝트 층의 `local` 처리처럼 `git check-ignore`로 커밋에서 빠지는지 확인한다.
2. `sandbox`에 `enabled: true`, `allowUnsandboxedCommands: false`를 넣는다. 이미 다른 값이 있으면 값을 보여 주고 바꿀지 묻는다. `failIfUnavailable`은 넣지 않는다. 커밋한 설정에 넣으면 bubblewrap이 없는 팀원은 이 저장소에서 Claude Code를 시작하지 못하기 때문이다. 대신 doctor가 점검한다.
3. `T/rules/secret-scan.md`의 "목록 맞추기" 표대로 `sandbox.filesystem.denyRead`와 `sandbox.filesystem.allowRead`에 빠진 항목을 더한다. 이 두 목록은 순서와 무관하다. `secret-files`에 대응하는 `!P` 줄이 없는 `allowRead` 항목은 보여 주고 지울지 묻는다. deny 규칙도 샌드박스에 자동으로 더해지지만, 확인한 범위에서는 하위 디렉터리의 비밀 파일을 막지 못했으므로 따로 적는다.

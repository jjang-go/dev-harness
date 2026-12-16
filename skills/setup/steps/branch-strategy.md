# 브랜치 전략

1. `.claude/rules/branch-strategy.md`가 이미 있으면 첫 줄의 `<!-- branch-strategy: ... -->` 표식으로 현재 전략을 알려 주고, 바꿀지 먼저 묻는다. 유지하면 이 단계를 건너뛴다.
2. 아래 4개 중 고르게 한다. 각 선택지에 해당 `T/branching/<이름>/branch-strategy.md`의 첫 문단을 요약해 설명으로 붙인다.
   - `gitflow`: 릴리스 주기가 있고 여러 버전을 관리하는 프로젝트
   - `githubflow`: `main` 하나와 짧은 브랜치·PR, 지속적 배포
   - `gitlabflow`: 환경 브랜치형(`main` → `pre-production` → `production`)
   - `trunk-based`: 트렁크 하나에 자주 통합
3. 선택값은 선택값 기반 설치 단계에서 `.claude/rules/branch-strategy.md`로 설치한다. 첫 줄 표식은 지우지 않는다. `doctor`가 이 표식을 읽는다.

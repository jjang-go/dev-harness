# 선택값 기반 설치

플랫폼부터 서드파티 고지까지의 단계에서 모은 선택값대로 한꺼번에 복사한다. 조건 칸에 단계 이름이 있는 행은 그 단계 파일에 적힌 설치 처리(예: CLAUDE.md 단계의 기존 파일 처리, 브랜치 전략 단계의 첫 줄 표식)를 함께 따른다.

| 조건 | 원본 | 설치 위치 |
| --- | --- | --- |
| GitHub | `T/platforms/github/.github/` | `.github/` |
| GitLab | `T/platforms/gitlab/.gitlab/` | `.gitlab/` |
| 공통 | `T/rules/pr-issue-guidelines.md` | `.claude/rules/pr-issue-guidelines.md` |
| 공통 | `T/docs/specs/TEMPLATE.md` | `docs/specs/TEMPLATE.md` |
| 브랜치 전략 선택 | `T/branching/<전략>/branch-strategy.md` | `.claude/rules/branch-strategy.md` |
| CLAUDE.md 선택 | `T/CLAUDE.md` 또는 이전 결과 | `CLAUDE.md` 등 |
| ARCHITECTURE.md 선택 | ARCHITECTURE.md와 규칙 | ARCHITECTURE.md 단계의 표 |
| 서드파티 고지 선택 | `T/docs/THIRD_PARTY_NOTICES.md` | `THIRD_PARTY_NOTICES.md` |

필요한 상위 디렉터리는 만들고, `.DS_Store`는 복사하지 않는다.

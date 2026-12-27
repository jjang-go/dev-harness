# dev-harness

내가 쓰는 개발 규칙 세트(하네스)를 프로젝트마다 초기 세팅해주는 나만의 Claude Code 플러그인.

## 사전 요구사항

- Claude Code (플러그인 지원 버전)
- 하네스를 설치할 프로젝트는 git 저장소여야 한다.

## 빠른 시작

1. 마켓플레이스를 등록한다.

   ```
   /plugin marketplace add jjang-go/dev-harness
   ```

2. 플러그인을 설치한다. `/plugin`의 Installed 목록에 `dev-harness`가 보이면 된다.

   ```
   /plugin install dev-harness@jjang-go
   ```

3. 하네스를 설치할 프로젝트에서 setup을 실행한다. 단계마다 묻는 질문에 답하면 마지막에 바뀐 파일 목록이 나온다.

   ```
   /dev-harness:setup
   ```

setup은 기존 파일을 말없이 덮어쓰지 않고, 설치가 끝나도 커밋하지 않는다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `/dev-harness:setup` | 현재 프로젝트에 하네스를 설치한다. |
| `/dev-harness:doctor` | 설치 상태를 점검하고 문제를 보고한다. 파일은 고치지 않는다. |
| `/dev-harness:update` | 기기 전역에 설치한 도구의 갱신 상태를 보여 주고, 고른 것만 갱신한다. |

## setup이 설치하는 것

항목별 설치 위치, 조건, 필요한 도구는 `skills/setup/SKILL.md`의 "순서" 표에 있는 단계 파일(`skills/setup/steps/`)에 있다.

| 항목 | 범위 |
| --- | --- |
| 커밋 메시지 템플릿과 커밋 훅 | 프로젝트 |
| 비밀값 커밋 방지와 Claude 비밀 파일 읽기 차단 | 프로젝트 |
| 커밋 메시지·README·PR·이슈 작성 규칙, PR·이슈·기능 명세 템플릿 | 프로젝트 |
| 브랜치 전략 규칙 (4개 중 선택) | 프로젝트 |
| 코딩 지침 `CLAUDE.md` | 프로젝트 |
| 아키텍처 문서 (선택) | 프로젝트 |
| 서드파티 고지 (선택) | 프로젝트 |
| oh-my-claudecode (선택) | 기기 전역 |
| 세션 도구와 세션 연계 훅 (선택) | 기기 전역 |
| harness (선택) | 기기 전역 |
| security-audit (선택) | 기기 전역 |
| fluent-korean 출력 스타일 (선택) | 기기 전역과 프로젝트 |
| claude-obsidian 지식 볼트 (선택) | 기기 전역과 프로젝트 |
| codegraph 코드 그래프 (선택) | 기기 전역과 프로젝트 |
| 플러그인 자동 갱신 | 기기 전역 |

## 갱신

dev-harness를 켜 둔 프로젝트에서 세션을 시작하면 하루에 한 번 갱신할 것이 있는지 확인해 알려 준다. 0.5.0 이전 버전에서 올라올 때는 한 번 직접 갱신해야 하며, 방법은 `CHANGELOG.md`의 0.6.0 항목에 있다.

## 개발

```
claude --plugin-dir .
claude plugin validate .
```

- 구조: `skills/`에 setup·doctor·update 스킬, `hooks/`에 갱신 확인 훅, `templates/`에 대상 프로젝트와 `~/.claude/`로 복사되는 템플릿과 규칙이 있다.
- 시험: `tests/containers/`의 시험 컨테이너와 `tests/scenarios.md`의 재현 시나리오로 setup을 확인한다.
- 브랜치 전략: Gitflow. 규칙은 `templates/branching/gitflow/branch-strategy.md`에 있다.

## 문서 목록

- `CHANGELOG.md`: 릴리스별 변경 이력
- `THIRD_PARTY_NOTICES.md`: 포함한 서드파티 자료의 고지

## 라이선스

MIT. 전문은 `LICENSE`에 있다.

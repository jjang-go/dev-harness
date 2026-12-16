# harness

harness(Apache-2.0 라이선스)는 프로젝트에 맞는 에이전트 팀과 그 에이전트가 쓸 스킬을 설계해 만들어 주는 플러그인이다. `/harness:harness`(하네스 구성·점검)와 `/harness:evolve`(실행 결과를 반영한 개선) 스킬을 제공한다. 스킬을 실행하면 대상 프로젝트에 `.claude/agents/`와 `.claude/skills/`를 만들고 `CLAUDE.md`에 짧은 안내를 더한다. 설치만으로는 프로젝트 파일이 바뀌지 않는다. 여러 프로젝트에서 쓰는 도구이므로 기기 전역(user 범위)에 설치한다.

세션 도구 단계까지 끝낸 뒤 진행한다. 플러그인 층 하나뿐이고, 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다.

1. **플러그인 층**: "플러그인 층 공통 절차"를 따른다.
   - `id` 접두어: `harness@`
   - 마켓: 이름 `harness-marketplace`, 추가 명령 `claude plugin marketplace add revfactory/harness`
   - 설치 명령: `claude plugin install harness@harness-marketplace --scope user`
   - 없을 때 덧붙일 설명: 위 설명과 함께, "하네스 구성해줘" 같은 요청에 이 스킬이 자동으로 쓰일 수 있다는 점과 새로 설치한 플러그인은 Claude Code를 다시 시작해야 쓸 수 있다는 점을 알린다.
   - project·local 범위뿐일 때의 영향: 다른 프로젝트에서는 `/harness:*` 스킬을 쓰지 못한다.

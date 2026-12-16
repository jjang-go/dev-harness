# CLAUDE.md

프로젝트 루트의 `CLAUDE.md` 상태에 따라 나눈다. 선택값(설치 방식)은 선택값 기반 설치 단계에서 실행한다.

- **없음** → `T/CLAUDE.md`를 `CLAUDE.md`로 설치한다.
- **첫 줄이 `<!-- claude-md: karpathy-guidelines -->`** → 이미 하네스 CLAUDE.md다. 내용이 템플릿과 같으면 건너뛰고, 다르면 "충돌 처리"를 따른다.
- **그 밖의 기존 CLAUDE.md**
  1. 기존 내용을 `.claude/` 구조에 맞게 나눠 옮기자고 제안한다(`이전` / `거절`). 제안에는 내용을 읽고 파악한 분류안을 함께 보여 준다.
     - 주제별 지침 → `.claude/rules/<주제>.md` (특정 경로에만 해당하면 frontmatter `paths`로 제한)
     - 개인 선호·로컬 환경 내용만 → `CLAUDE.local.md` (gitignore 대상이므로 팀 지침은 넣지 않는다)
  2. `이전`이면 분류안대로 파일을 만든다.
  3. `거절`이면 기존 내용을 통째로 `.claude/rules/project-guidelines.md`로 옮긴다. 개인 내용만 `CLAUDE.local.md`로 분리한다.
  4. 어느 쪽이든 옮긴 내용이 빠짐없이 새 파일에 들어갔는지 확인한 뒤에만 루트 `CLAUDE.md`를 `T/CLAUDE.md`로 바꾼다. 확인하기 전에는 원본을 지우지 않는다.
  5. `CLAUDE.local.md`를 만들었다면 `.gitignore`에 `CLAUDE.local.md` 줄이 있는지 확인하고, 없으면 추가한다(`.gitignore`가 없으면 만든다). 개인 메모가 커밋되지 않게 하려는 것이다.

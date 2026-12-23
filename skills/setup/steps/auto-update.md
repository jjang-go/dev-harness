# 자동 갱신

Claude Code는 마켓의 자동 갱신이 켜져 있으면, 대화형 세션에서 첫 메시지를 보낸 뒤 최대 10분 안에 그 마켓과 거기서 설치한 플러그인을 갱신한다. 공식 마켓이 아니면 자동 갱신이 기본으로 꺼져 있어서, 하네스 플러그인은 새 버전이 나와도 직접 갱신하기 전까지 예전 버전에 머문다. 그래서 하네스가 쓰는 마켓의 자동 갱신을 한 번에 묻고 켠다.

codegraph 단계까지 끝낸 뒤 진행한다. 기기 전역을 바꾸므로 반드시 묻고 나서 실행한다.

| 마켓 | 플러그인 |
| --- | --- |
| `jjang-go` | dev-harness |
| `omc` | oh-my-claudecode |
| `harness-marketplace` | harness |
| `fluent-korean` | fluent-korean |
| `agricidaniel-claude-obsidian` | claude-obsidian |

1. **대상**: `claude plugin marketplace list --json`의 `name`에 있는 위 마켓만 본다. 등록하지 않은 마켓은 쓰지 않으므로 묻지 않는다.
2. **상태**: 마켓마다 `~/.claude/settings.json`의 `extraKnownMarketplaces.<마켓>.autoUpdate`가 있으면 그 값을, 없으면 `~/.claude/plugins/known_marketplaces.json`의 `<마켓>.autoUpdate`를 본다. 둘 다 없으면 꺼진 것으로 본다. settings 값이 우선하고, `/plugin`의 Marketplaces 화면에서 켠 값은 `known_marketplaces.json`에 들어가기 때문이다. doctor도 이 기준을 쓴다.
3. **끄는 환경 변수**: `~/.claude/settings.json`의 `env`나 현재 셸에 `DISABLE_UPDATES`, `DISABLE_AUTOUPDATER`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` 중 하나가 있고 `FORCE_AUTOUPDATE_PLUGINS`가 `1`이 아니면, 모든 마켓의 자동 갱신이 꺼진다. 이때는 켜도 동작하지 않으므로 묻지 않고, 그 변수 이름과 함께 마무리에서 알린다. 플러그인 자동 갱신만 다시 켜려면 `FORCE_AUTOUPDATE_PLUGINS`를 `1`로 두면 된다는 점도 함께 알린다.
4. **선택**: 꺼진 마켓이 없으면 질문 없이 이 단계를 끝낸다. 있으면 아래를 설명하고 켤 마켓을 여러 개 고르게 한다(`multiSelect`). 각 선택지는 마켓 이름과 플러그인 이름을 함께 보여 준다.
   - 갱신은 Claude Code가 한다. 새 버전은 `/reload-plugins`를 실행하거나 다음에 Claude Code를 시작할 때부터 쓰인다.
   - 플러그인이 갱신되면 동작이 예고 없이 바뀔 수 있다. 끄려면 `/plugin` → Marketplaces에서 그 마켓의 `Turn off auto-update`를 고른다.
   - `~/.claude/settings.json`의 `extraKnownMarketplaces`가 바뀐다.
5. **기록**: 고른 마켓마다 `~/.claude/settings.json`의 `extraKnownMarketplaces.<마켓>.autoUpdate`를 `true`로 둔다. 그 마켓 항목이 없으면 `known_marketplaces.json`의 `<마켓>.source`를 그대로 복사해 `{ "source": ..., "autoUpdate": true }`로 만든다. 다른 키와 다른 마켓 항목은 건드리지 않는다. 파일을 JSON으로 읽을 수 없으면 고치지 말고 보고한 뒤 이 단계를 끝낸다. 바꾼 뒤 파일을 다시 읽어 값이 들어갔고 JSON이 깨지지 않았는지 확인한다.

# codegraph 한국어 질의 규칙

작업 중인 저장소에 `.codegraph/`가 있을 때만 적용한다.

codegraph는 질의의 단어를 심볼 이름, 파일 이름, 코드에 나오는 단어와 글자 그대로 맞춰 본다. 뜻으로 찾지 않으므로 `임베딩은`, `호출돼` 같은 한국어 단어는 거의 맞지 않는다. 그래서 프롬프트마다 자동으로 붙는 codegraph 문맥(`<codegraph_context>`)은 질문이 한국어면 "No relevant code found"로 끝나기 쉽다.

- 한국어로 받은 코드 질문은 `codegraph_explore`를 호출할 때 코드에 나올 법한 식별자, 파일 이름, 영어 기술 용어로 바꿔 질의한다. 예: "검색에서 임베딩은 어디서 호출돼?" → `embedding embed search retriever`
- 자동 문맥이 결과 없음으로 끝났다고 codegraph를 건너뛰지 않는다. 바꾼 질의로 `codegraph_explore`를 한 번 호출하고, 그래도 없을 때 Grep과 Read로 넘어간다.
- 식별자를 모르면 디렉터리 이름이나 기능 이름 수준의 영어 단어로 먼저 질의해 후보를 얻는다.

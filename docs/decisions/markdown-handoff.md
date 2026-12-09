# URL 변환과 LLM 넘기기

## Decisions

- URL 변환(페이지 가져오기와 defuddle 추출)은 서버에서 실행합니다. defuddle은 Node에서 linkedom과 `defuddle/node`로 돌립니다.
- ChatGPT·Claude로 열 때 프롬프트와 본문을 합친 텍스트가 URL 한도(`lib/convert/llm-handoff.ts`의 `URL_LIMIT`, 인코딩된 전체 URL 기준 8,000자)에 들어가면 `?q=`로 넘깁니다.
- 한도를 넘으면 본문을 자르지 않습니다. 프롬프트와 본문 전체를 클립보드에 복사하고, 빈 채팅을 새 탭으로 연 뒤 붙여넣기 안내를 보여줍니다.
- 프롬프트는 ChatGPT·Claude로 열기에만 적용합니다. 복사하기와 .md 다운로드는 항상 본문 Markdown만 다룹니다.
- 직접 입력한 프롬프트는 저장하지 않습니다.

## Boundaries

- 로그인이 필요한 페이지와 JS로만 그려지는 페이지는 지원하지 않습니다. 추출 결과가 비면 오류로 처리합니다.
- 서버 방어(SSRF 차단, rate limit 등)는 강의용 템플릿 예산상 범위 밖입니다.

## Why

브라우저가 남의 페이지를 직접 가져오면 CORS에 막히므로 변환은 서버에서 해야 합니다.

긴 본문은 사용자가 "클릭 한 번"보다 "내용 유실 없음"을 택했습니다. 그래서 조용히 잘라 보내는 방식 대신 클립보드 경로를 씁니다.

## Reconsider when

- ChatGPT나 Claude가 `?q=` 형식을 바꾸거나 길이 한도를 공개해서 8,000자 기준이 맞지 않게 될 때. 클립보드 경로는 어느 경우에도 쓸 수 있는 우회로입니다.

## Still-rejected alternatives

- 한도를 넘는 본문을 잘라서 `?q=`로 보내는 방식 — 내용이 조용히 유실됩니다.

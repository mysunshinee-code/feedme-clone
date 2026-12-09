import { expect, test } from "vitest";

import {
  URL_LIMIT,
  buildPayload,
  markdownFilename,
  planHandoff,
} from "./llm-handoff";

test("프롬프트가 있으면 본문 앞에 빈 줄을 두고 붙인다", () => {
  expect(buildPayload("본문", "요약해줘")).toBe("요약해줘\n\n본문");
});

test("프롬프트가 비어 있으면 본문만 전달한다", () => {
  expect(buildPayload("본문", "  ")).toBe("본문");
});

test("한도 이하면 서비스별 ?q= URL을 만든다", () => {
  const chatgpt = planHandoff("chatgpt", "hello", "요약해줘");
  const claude = planHandoff("claude", "hello", "");
  expect(chatgpt).toEqual({
    kind: "url",
    url: `https://chatgpt.com/?q=${encodeURIComponent("요약해줘\n\nhello")}`,
  });
  expect(claude).toEqual({
    kind: "url",
    url: `https://claude.ai/new?q=${encodeURIComponent("hello")}`,
  });
});

test("한도를 넘으면 자르지 않고 전체 텍스트를 클립보드용으로 돌려준다", () => {
  const long = "가".repeat(URL_LIMIT);
  const plan = planHandoff("claude", long, "요약해줘");
  expect(plan).toEqual({
    kind: "clipboard",
    text: `요약해줘\n\n${long}`,
    url: "https://claude.ai/new",
  });
});

test("파일명은 제목 기반이고 금지 문자를 제거한다", () => {
  expect(markdownFilename("File over app")).toBe("File-over-app.md");
  expect(markdownFilename('a/b:c*?"<>|')).toBe("abc.md");
  expect(markdownFilename("///")).toBe("page.md");
});

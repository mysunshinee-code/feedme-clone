import { afterEach, expect, test, vi } from "vitest";

import { ConvertError, convertUrl, parseHttpUrl } from "./convert-url";

afterEach(() => vi.unstubAllGlobals());

const page = `<html><head><title>File over app</title>
<meta name="author" content="Steph Ango"></head>
<body><article><h1>File over app</h1><p>${"Hello world. ".repeat(40)}</p></article></body></html>`;

test("http/https가 아니면 null을 돌려준다", () => {
  expect(parseHttpUrl("ftp://a.com")).toBeNull();
  expect(parseHttpUrl("not a url")).toBeNull();
  expect(parseHttpUrl("https://a.com")?.hostname).toBe("a.com");
});

test("형식이 잘못된 주소는 invalid-url 오류다", async () => {
  await expect(convertUrl("javascript:alert(1)")).rejects.toMatchObject({
    code: "invalid-url",
  });
});

test("4xx/5xx 응답은 fetch-failed 오류이고 상태 코드를 알려준다", async () => {
  vi.stubGlobal("fetch", async () => new Response("no", { status: 403 }));
  const err = await convertUrl("https://a.com/x").catch((e) => e);
  expect(err).toBeInstanceOf(ConvertError);
  expect(err.code).toBe("fetch-failed");
  expect(err.message).toContain("403");
});

test("네트워크 오류는 fetch-failed 오류다", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("fail");
  });
  await expect(convertUrl("https://a.com")).rejects.toMatchObject({
    code: "fetch-failed",
  });
});

test("본문이 없으면 empty-content 오류다", async () => {
  vi.stubGlobal(
    "fetch",
    async () => new Response("<html><body></body></html>", { status: 200 })
  );
  await expect(convertUrl("https://a.com")).rejects.toMatchObject({
    code: "empty-content",
  });
});

test("정상 페이지는 제목과 Markdown 본문을 돌려준다", async () => {
  vi.stubGlobal("fetch", async () => new Response(page, { status: 200 }));
  const r = await convertUrl("https://a.com/p");
  expect(r.title).toBe("File over app");
  expect(r.markdown).toContain("Hello world.");
});

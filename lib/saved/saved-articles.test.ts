import { describe, expect, it } from "vitest";

import { hostOf, loginHrefForSave } from "./saved-articles";

describe("hostOf", () => {
  it("주소에서 www를 뺀 도메인만 돌려준다", () => {
    expect(hostOf("https://www.example.com/a/b?x=1")).toBe("example.com");
  });

  it("스킴 없이 입력한 주소도 도메인을 뽑는다", () => {
    expect(hostOf("blog.example.com/post")).toBe("blog.example.com");
  });

  it("해석할 수 없으면 입력을 그대로 돌려준다", () => {
    expect(hostOf("")).toBe("");
  });
});

describe("loginHrefForSave", () => {
  it("로그인 후 변환하던 주소가 입력칸에 채워진 홈으로 돌아오게 한다", () => {
    const href = loginHrefForSave("https://example.com/a?x=1&y=2");
    const next = new URL(href, "http://localhost").searchParams.get("next");
    expect(href.startsWith("/auth/login?next=")).toBe(true);
    expect(next).toBe(
      `/?url=${encodeURIComponent("https://example.com/a?x=1&y=2")}`
    );
  });
});

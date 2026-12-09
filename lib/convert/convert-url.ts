import { parseHTML } from "linkedom";
import { Defuddle } from "defuddle/node";

export type ConvertResult = {
  title: string;
  author: string;
  markdown: string;
};

export type ConvertErrorCode =
  | "invalid-url"
  | "fetch-failed"
  | "empty-content";

export class ConvertError extends Error {
  constructor(
    public code: ConvertErrorCode,
    message: string
  ) {
    super(message);
  }
}

export function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export async function convertUrl(input: string): Promise<ConvertResult> {
  const url = parseHttpUrl(input);
  if (!url) {
    throw new ConvertError(
      "invalid-url",
      "http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요."
    );
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; feedme-clone/0.1)",
        accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ConvertError(
      "fetch-failed",
      `${url.href} 에 연결하지 못했어요. 주소가 맞는지, 사이트가 열려 있는지 확인해 주세요.`
    );
  }
  if (!res.ok) {
    throw new ConvertError(
      "fetch-failed",
      `서버가 ${url.href} 에서 ${res.status} 응답을 받았어요. 로그인이 필요하거나 접근을 막은 페이지일 수 있어요.`
    );
  }

  const html = await res.text();
  const { document } = parseHTML(html);
  const result = await Defuddle(document as unknown as Document, url.href, {
    markdown: true,
  });

  const markdown = (result.content ?? "").trim();
  if (!markdown) {
    throw new ConvertError(
      "empty-content",
      "이 페이지에서는 읽을 수 있는 본문이 추출되지 않았어요. 스크립트로만 그려지는 페이지일 수 있어요."
    );
  }

  return {
    title: result.title?.trim() || url.hostname,
    author: result.author?.trim() ?? "",
    markdown,
  };
}

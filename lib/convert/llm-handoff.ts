export type LlmService = "chatgpt" | "claude";

// 인코딩된 전체 URL 길이 한도(스펙 가정). 넘으면 클립보드 경로로 간다.
export const URL_LIMIT = 8000;

const ENDPOINTS: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

export function buildPayload(markdown: string, prompt: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

export type Handoff =
  | { kind: "url"; url: string }
  | { kind: "clipboard"; text: string; url: string };

export function planHandoff(
  service: LlmService,
  markdown: string,
  prompt: string
): Handoff {
  const text = buildPayload(markdown, prompt);
  const base = ENDPOINTS[service];
  const url = `${base}?q=${encodeURIComponent(text)}`;
  if (url.length <= URL_LIMIT) return { kind: "url", url };
  return { kind: "clipboard", text, url: base };
}

export function markdownFilename(title: string): string {
  const safe = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80)
    .replace(/^[-.]+|[-.]+$/g, "");
  return `${safe || "page"}.md`;
}

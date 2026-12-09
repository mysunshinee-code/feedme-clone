export type SavedArticleInput = {
  url: string;
  title: string;
  author: string;
  markdown: string;
};

export function hostOf(url: string): string {
  const raw = url.trim();
  if (!raw) return "";
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
      ? raw
      : `https://${raw}`;
    return new URL(withScheme).hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}

// 로그인 뒤 변환하던 주소가 입력칸에 채워진 홈으로 돌아오게 한다.
export function loginHrefForSave(url: string): string {
  const next = `/?url=${encodeURIComponent(url)}`;
  return `/auth/login?next=${encodeURIComponent(next)}`;
}

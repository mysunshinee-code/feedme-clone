"use client";

import { useState } from "react";
import { AlertCircleIcon, XIcon } from "lucide-react";

import { SaveButton } from "@/components/saved/save-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { SavedArticleInput } from "@/lib/saved/saved-articles";
import { ResultCard } from "./result-card";

type ErrorInfo = { title: string; message: string };

const ERROR_TITLES: Record<string, string> = {
  "invalid-url": "올바른 주소가 아니에요",
  "fetch-failed": "페이지를 가져오지 못했어요",
  "empty-content": "본문을 찾지 못했어요",
};

export function Converter({ initialUrl = "" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SavedArticleInput | null>(null);
  const [error, setError] = useState<ErrorInfo | null>(null);

  function resetOutputs() {
    setResult(null);
    setError(null);
  }

  async function convert(e: React.FormEvent) {
    e.preventDefault();
    if (loading || !url.trim()) return;
    resetOutputs();
    setLoading(true);
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ ...data, url: url.trim() });
      } else {
        setError({
          title: ERROR_TITLES[data.code] ?? "변환하지 못했어요",
          message: data.message,
        });
      }
    } catch {
      setError({
        title: ERROR_TITLES["fetch-failed"],
        message: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
      });
    } finally {
      setLoading(false);
    }
  }

  function clear() {
    setUrl("");
    resetOutputs();
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={convert} className="flex flex-col gap-2" noValidate>
        <label htmlFor="url" className="text-sm font-medium">
          웹 페이지 주소
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="url"
              type="text"
              inputMode="url"
              autoComplete="off"
              placeholder="https://example.com/article"
              value={url}
              disabled={loading}
              onChange={(e) => setUrl(e.target.value)}
              className="pr-9"
            />
            {url && !loading && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="지우기"
                title="지우기"
                className="absolute top-0 right-0 text-muted-foreground"
                onClick={clear}
              >
                <XIcon />
              </Button>
            )}
          </div>
          <Button type="submit" disabled={loading || !url.trim()}>
            {loading ? "변환 중…" : "변환"}
          </Button>
        </div>
      </form>

      {!loading && !result && !error && (
        <div className="rounded-xl border border-dashed px-5 py-10 text-center text-muted-foreground">
          <strong className="mb-1 block font-semibold text-foreground">
            아직 변환한 페이지가 없어요
          </strong>
          위에 기사나 블로그 글 주소를 붙여넣고 변환을 눌러 보세요.
        </div>
      )}

      {loading && (
        <Card aria-busy="true" aria-label="변환 중">
          <CardHeader>
            <Skeleton className="h-6 w-[70%]" />
            <Skeleton className="h-3.5 w-[35%]" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-[92%]" />
            <Skeleton className="h-3.5 w-[96%]" />
            <Skeleton className="h-3.5 w-[60%]" />
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>{error.title}</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {result && (
        <ResultCard
          title={result.title}
          author={result.author}
          markdown={result.markdown}
          extraActions={<SaveButton article={result} />}
          footerRight="defuddle로 추출"
        />
      )}
    </div>
  );
}

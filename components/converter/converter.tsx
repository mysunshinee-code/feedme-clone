"use client";

import { useRef, useState } from "react";
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CopyIcon,
  DownloadIcon,
  InfoIcon,
  XIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type LlmService,
  markdownFilename,
  planHandoff,
} from "@/lib/convert/llm-handoff";
import { MarkdownView } from "./markdown-view";

type Result = { title: string; author: string; markdown: string };
type ErrorInfo = { title: string; message: string };

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const PRESET_ITEM_CLASS =
  "bg-background aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";
const CUSTOM = "__custom";
const SERVICE_LABEL = { chatgpt: "ChatGPT", claude: "Claude" } as const;

const ERROR_TITLES: Record<string, string> = {
  "invalid-url": "올바른 주소가 아니에요",
  "fetch-failed": "페이지를 가져오지 못했어요",
  "empty-content": "본문을 찾지 못했어요",
};

export function Converter() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [clipNote, setClipNote] = useState(false);
  const [flash, setFlash] = useState("");
  const [copied, setCopied] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function showFlash(message: string) {
    setFlash(message);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(""), 2400);
  }

  function resetOutputs() {
    setResult(null);
    setError(null);
    setClipNote(false);
    setFlash("");
    setCopied(false);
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
        setResult(data);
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

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.markdown);
      setCopied(true);
      showFlash("Markdown 원문을 클립보드에 복사했어요. (프롬프트는 포함되지 않아요)");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      showFlash("클립보드에 복사하지 못했어요. 브라우저 권한을 확인해 주세요.");
    }
  }

  function download() {
    if (!result) return;
    const blob = new Blob([result.markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = markdownFilename(result.title);
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    showFlash(`${a.download} 다운로드를 시작했어요.`);
  }

  async function send(service: LlmService) {
    if (!result) return;
    const prompt = selected === CUSTOM ? custom : (selected ?? "");
    const plan = planHandoff(service, result.markdown, prompt);
    setClipNote(false);
    if (plan.kind === "url") {
      window.open(plan.url, "_blank", "noopener");
      return;
    }
    // 사용자 클릭 직후에 복사와 새 탭 열기를 함께 시작해 팝업 차단을 피한다.
    const copying = navigator.clipboard.writeText(plan.text);
    window.open(plan.url, "_blank", "noopener");
    try {
      await copying;
      setClipNote(true);
      setFlash("");
    } catch {
      showFlash("클립보드에 복사하지 못했어요. 브라우저 권한을 확인해 주세요.");
    }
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
        <Card className="gap-0 py-0">
          <CardHeader className="gap-3.5 px-5 py-5">
            <h2 className="text-[22px] leading-snug font-semibold break-keep">
              {result.title}
            </h2>
            {result.author && (
              <div className="text-sm text-muted-foreground">
                저자{" "}
                <b className="font-medium text-foreground">{result.author}</b>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copy}>
                <CopyIcon />
                {copied ? "복사됨" : "복사하기"}
              </Button>
              <Button variant="outline" size="sm" onClick={download}>
                <DownloadIcon />
                .md 다운로드
              </Button>
            </div>
          </CardHeader>
          <div className="flex flex-col gap-3 border-y bg-muted px-5 py-4">
            <div className="flex items-baseline gap-2 text-sm font-semibold">
              LLM에 보내기
              <small className="text-xs font-normal text-muted-foreground">
                프롬프트는 선택 사항이에요
              </small>
            </div>
            <ToggleGroup
              variant="outline"
              spacing={1.5}
              className="flex-wrap"
              aria-label="프롬프트"
              value={selected ? [selected] : []}
              onValueChange={(v) => {
                const next = v[0] ?? null;
                if (next !== CUSTOM) setCustom("");
                setSelected(next);
              }}
            >
              {PRESETS.map((p) => (
                <ToggleGroupItem key={p} value={p} className={PRESET_ITEM_CLASS}>
                  {p}
                </ToggleGroupItem>
              ))}
              <ToggleGroupItem value={CUSTOM} className={PRESET_ITEM_CLASS}>
                직접 입력
              </ToggleGroupItem>
            </ToggleGroup>
            {selected === CUSTOM && (
              <Input
                aria-label="직접 입력 프롬프트"
                placeholder="예: 핵심만 세 줄로 정리해줘 (저장되지 않아요)"
                value={custom}
                autoFocus
                onChange={(e) => setCustom(e.target.value)}
              />
            )}
            <div className="flex flex-wrap gap-2">
              {(["chatgpt", "claude"] as const).map((s) => (
                <Button
                  key={s}
                  className="max-sm:flex-1"
                  onClick={() => send(s)}
                >
                  {SERVICE_LABEL[s]}로 열기
                  <ArrowUpRightIcon />
                </Button>
              ))}
            </div>
            {clipNote && (
              <Alert role="status">
                <InfoIcon />
                <AlertTitle>클립보드에 복사했어요</AlertTitle>
                <AlertDescription>
                  본문이 길어서 주소에 담을 수 없어요. 프롬프트와 본문 전체를
                  복사하고 빈 채팅을 열었어요. 채팅창에 붙여넣기(Ctrl/⌘+V)하세요.
                </AlertDescription>
              </Alert>
            )}
            <div role="status" className="min-h-5 text-sm text-muted-foreground">
              {flash}
            </div>
          </div>
          <MarkdownView markdown={result.markdown} />
          <div className="flex flex-wrap justify-between gap-3 px-5 py-3 text-xs text-muted-foreground">
            <span>원문 Markdown {result.markdown.length.toLocaleString()}자</span>
            <span>defuddle로 추출</span>
          </div>
        </Card>
      )}
    </div>
  );
}

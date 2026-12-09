"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRightIcon,
  CopyIcon,
  DownloadIcon,
  InfoIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type LlmService,
  markdownFilename,
  planHandoff,
} from "@/lib/convert/llm-handoff";
import { MarkdownView } from "./markdown-view";

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const PRESET_ITEM_CLASS =
  "bg-background aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";
const CUSTOM = "__custom";
const SERVICE_LABEL = { chatgpt: "ChatGPT", claude: "Claude" } as const;

type ResultCardProps = {
  title: string;
  author: string;
  markdown: string;
  // 제목 아래 보조 정보(예: 원문 링크).
  meta?: React.ReactNode;
  // 복사하기·다운로드 옆에 놓을 추가 액션(예: 저장).
  extraActions?: React.ReactNode;
  footerRight: string;
};

// 변환 결과와 저장한 글이 같이 쓰는 카드: 본문, 복사·다운로드, LLM 넘기기.
export function ResultCard({
  title,
  author,
  markdown,
  meta,
  extraActions,
  footerRight,
}: ResultCardProps) {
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

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      showFlash("Markdown 원문을 클립보드에 복사했어요. (프롬프트는 포함되지 않아요)");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      showFlash("클립보드에 복사하지 못했어요. 브라우저 권한을 확인해 주세요.");
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = markdownFilename(title);
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    showFlash(`${a.download} 다운로드를 시작했어요.`);
  }

  async function send(service: LlmService) {
    const prompt = selected === CUSTOM ? custom : (selected ?? "");
    const plan = planHandoff(service, markdown, prompt);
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
    <Card className="gap-0 py-0">
      <CardHeader className="gap-3.5 px-5 py-5">
        <h2 className="text-[22px] leading-snug font-semibold break-keep">
          {title}
        </h2>
        {author && (
          <div className="text-sm text-muted-foreground">
            저자 <b className="font-medium text-foreground">{author}</b>
          </div>
        )}
        {meta}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={copy}>
            <CopyIcon />
            {copied ? "복사됨" : "복사하기"}
          </Button>
          <Button variant="outline" size="sm" onClick={download}>
            <DownloadIcon />
            .md 다운로드
          </Button>
          {extraActions}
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
            <Button key={s} className="max-sm:flex-1" onClick={() => send(s)}>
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
      <MarkdownView markdown={markdown} />
      <div className="flex flex-wrap justify-between gap-3 px-5 py-3 text-xs text-muted-foreground">
        <span>원문 Markdown {markdown.length.toLocaleString()}자</span>
        <span>{footerRight}</span>
      </div>
    </Card>
  );
}

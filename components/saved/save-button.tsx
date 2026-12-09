"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  type SavedArticleInput,
  loginHrefForSave,
} from "@/lib/saved/saved-articles";
import { createClient } from "@/lib/supabase/client";

// 로그인한 사용자는 저장하고, 아니면 로그인 화면으로 보낸다.
export function SaveButton({ article }: { article: SavedArticleInput }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  async function save() {
    if (state === "saving") return;
    setState("saving");
    const supabase = createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) {
      router.push(loginHrefForSave(article.url));
      return;
    }
    const { error } = await supabase.from("saved_articles").upsert(
      {
        url: article.url,
        title: article.title,
        author: article.author,
        markdown: article.markdown,
        saved_at: new Date().toISOString(),
      },
      { onConflict: "user_id,url" }
    );
    setState(error ? "error" : "saved");
  }

  if (state === "saved") {
    return (
      <>
        <Button variant="outline" size="sm" disabled>
          <BookmarkCheckIcon />
          저장됨
        </Button>
        <Link
          href="/saved"
          className={buttonVariants({ variant: "link", size: "sm" })}
        >
          저장한 글 목록
        </Link>
      </>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={save}
        disabled={state === "saving"}
      >
        <BookmarkIcon />
        {state === "saving" ? "저장 중…" : "저장"}
      </Button>
      {state === "error" && (
        <p role="alert" className="text-sm text-destructive">
          저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </>
  );
}

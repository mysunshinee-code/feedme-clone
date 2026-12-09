import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";

import { ResultCard } from "@/components/converter/result-card";
import { buttonVariants } from "@/components/ui/button";
import { hostOf } from "@/lib/saved/saved-articles";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "저장한 글 · feedme" };

export default async function SavedArticlePage({
  params,
}: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/saved/${id}`)}`);

  // RLS가 본인 글만 돌려주므로, 남의 글이나 없는 id는 똑같이 찾을 수 없다.
  const { data: article } = await supabase
    .from("saved_articles")
    .select("title, author, url, markdown, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (!article) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
      <Link
        href="/saved"
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "self-start",
        })}
      >
        <ArrowLeftIcon />
        저장한 글 목록
      </Link>
      <ResultCard
        title={article.title}
        author={article.author}
        markdown={article.markdown}
        meta={
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground underline underline-offset-3"
          >
            {hostOf(article.url)} 원문 보기
            <ExternalLinkIcon className="size-3.5" />
          </a>
        }
        footerRight={`${new Date(article.saved_at).toLocaleDateString("ko-KR")} 저장`}
      />
    </main>
  );
}

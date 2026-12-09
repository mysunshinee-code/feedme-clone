import Link from "next/link";
import { redirect } from "next/navigation";

import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { hostOf } from "@/lib/saved/saved-articles";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "저장한 글 · feedme" };

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" });

export default async function SavedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fsaved");

  // 본문은 글 화면에서만 불러온다.
  const { data: articles, error } = await supabase
    .from("saved_articles")
    .select("id, title, author, url, saved_at")
    .order("saved_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">저장한 글</h1>

      {error ? (
        <div role="alert" className="text-destructive">
          저장한 글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-dashed px-5 py-10 text-center text-muted-foreground">
          <strong className="mb-1 block font-semibold text-foreground">
            아직 저장한 글이 없어요
          </strong>
          <p className="mb-4">변환한 글에서 저장을 누르면 여기에 모여요.</p>
          <Link href="/" className={buttonVariants({ size: "sm" })}>
            글 변환하러 가기
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {articles.map((a) => (
            <li key={a.id}>
              <Link href={`/saved/${a.id}`} className="block">
                <Card className="gap-1.5 px-5 py-4 transition-colors hover:bg-muted">
                  <h2 className="text-base leading-snug font-semibold break-keep">
                    {a.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {[
                      a.author,
                      hostOf(a.url),
                      dateFormat.format(new Date(a.saved_at)),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

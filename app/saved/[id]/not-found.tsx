import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="rounded-xl border border-dashed px-5 py-10 text-center text-muted-foreground">
        <strong className="mb-1 block font-semibold text-foreground">
          찾을 수 없어요
        </strong>
        <p className="mb-4">없는 글이거나 볼 수 있는 글이 아니에요.</p>
        <Link href="/saved" className={buttonVariants({ size: "sm" })}>
          저장한 글 목록으로
        </Link>
      </div>
    </main>
  );
}

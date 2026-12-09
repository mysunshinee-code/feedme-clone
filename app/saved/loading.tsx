import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="저장한 글을 불러오는 중"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6"
    >
      <Skeleton className="h-8 w-32" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="gap-2 px-5 py-4">
            <Skeleton className="h-5 w-[70%]" />
            <Skeleton className="h-3.5 w-[40%]" />
          </Card>
        ))}
      </div>
    </main>
  );
}

import { Converter } from "@/components/converter/converter";

export default async function Home({ searchParams }: PageProps<"/">) {
  // 저장하려고 로그인했다가 돌아오면 변환하던 주소가 입력칸에 채워진다.
  const { url } = await searchParams;
  const initialUrl = typeof url === "string" ? url : "";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-balance break-keep">
          웹 페이지를 Markdown으로, 바로 LLM에게
        </h1>
        <p className="text-muted-foreground">
          주소를 붙여넣으면 본문만 깔끔하게 뽑아 복사하거나 ChatGPT·Claude로
          넘길 수 있어요.
        </p>
      </div>
      <Converter initialUrl={initialUrl} />
    </main>
  );
}

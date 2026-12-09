import { Converter } from "@/components/converter/converter";
import { ThemeToggle } from "@/components/converter/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="size-5.5 rounded-md bg-primary" aria-hidden />
          feedme
        </div>
        <ThemeToggle />
      </div>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-balance break-keep">
          웹 페이지를 Markdown으로, 바로 LLM에게
        </h1>
        <p className="text-muted-foreground">
          주소를 붙여넣으면 본문만 깔끔하게 뽑아 복사하거나 ChatGPT·Claude로
          넘길 수 있어요.
        </p>
      </div>
      <Converter />
    </main>
  );
}

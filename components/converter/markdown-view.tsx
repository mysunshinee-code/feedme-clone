import ReactMarkdown from "react-markdown";

export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div
      data-testid="markdown-view"
      className="px-5 py-5 text-[15px] leading-7 wrap-break-word [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_a]:underline [&_a]:underline-offset-3 [&_blockquote]:mb-3.5 [&_blockquote]:border-l-3 [&_blockquote]:border-border [&_blockquote]:py-0.5 [&_blockquote]:pl-3.5 [&_blockquote]:text-muted-foreground [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-px [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:mt-7 [&_h1]:mb-2.5 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mt-7 [&_h2]:mb-2.5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-semibold [&_img]:max-w-full [&_li]:my-1 [&_ol]:mb-3.5 [&_ol]:list-decimal [&_ol]:pl-5.5 [&_p]:mb-3.5 [&_pre]:mb-3.5 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:px-3.5 [&_pre]:py-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:mb-3.5 [&_ul]:list-disc [&_ul]:pl-5.5"
    >
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </div>
  );
}

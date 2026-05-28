"use client";

interface MarkdownPreviewProps {
  markdown: string;
}

function renderMarkdownLine(line: string, key: number) {
  if (line.startsWith("# ")) {
    return (
      <h1 key={key} className="text-xl font-bold text-zinc-100 mt-6 mb-3">
        {line.slice(2)}
      </h1>
    );
  }
  if (line.startsWith("## ")) {
    return (
      <h2 key={key} className="text-lg font-bold text-zinc-100 mt-5 mb-2">
        {line.slice(3)}
      </h2>
    );
  }
  if (line.startsWith("### ")) {
    return (
      <h3 key={key} className="text-base font-semibold text-zinc-200 mt-4 mb-1.5">
        {line.slice(4)}
      </h3>
    );
  }
  if (line.startsWith("- [ ] ")) {
    return (
      <div key={key} className="flex items-center gap-2 py-0.5">
        <span className="w-4 h-4 rounded border border-zinc-600 bg-zinc-800 shrink-0" />
        <span className="text-sm text-zinc-300">{line.slice(6)}</span>
      </div>
    );
  }
  if (line.startsWith("- [x] ")) {
    return (
      <div key={key} className="flex items-center gap-2 py-0.5">
        <span className="w-4 h-4 rounded border border-emerald-500 bg-emerald-500/30 shrink-0 flex items-center justify-center text-[10px] text-emerald-300">
          ✓
        </span>
        <span className="text-sm text-zinc-300">{line.slice(6)}</span>
      </div>
    );
  }
  if (line.startsWith("- ")) {
    return (
      <li key={key} className="text-sm text-zinc-300 ml-4 list-disc py-0.5">
        {line.slice(2)}
      </li>
    );
  }
  if (line.startsWith("**") && line.endsWith("**")) {
    return (
      <p key={key} className="text-sm font-bold text-zinc-200 my-1">
        {line.slice(2, -2)}
      </p>
    );
  }
  if (line.startsWith("> ")) {
    return (
      <blockquote
        key={key}
        className="border-l-2 border-violet-500/50 pl-3 py-1 my-2 text-sm text-zinc-400 italic"
      >
        {line.slice(2)}
      </blockquote>
    );
  }
  if (line.startsWith("```")) {
    return null;
  }
  if (line === "---") {
    return <hr key={key} className="my-4 border-zinc-800" />;
  }
  if (line.trim() === "") {
    return <div key={key} className="h-2" />;
  }
  // Inline markdown: bold
  const rendered = line.replace(
    /\*\*(.*?)\*\*/g,
    '<strong class="text-zinc-200 font-semibold">$1</strong>'
  );
  return (
    <p
      key={key}
      className="text-sm text-zinc-300 leading-relaxed"
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
}

export function MarkdownPreview({ markdown }: MarkdownPreviewProps) {
  const lines = markdown.split("\n");
  const elements: React.ReactNode[] = [];
  let codeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      codeBlock = !codeBlock;
      if (codeBlock) {
        const codeContent = lines
          .slice(i + 1)
          .join("\n")
          .split("```")[0];
        elements.push(
          <div key={i} className="bg-zinc-900 rounded-lg border border-zinc-800 my-2 p-3">
            <pre className="text-xs text-zinc-400 font-mono overflow-x-auto">
              {codeContent}
            </pre>
          </div>
        );
        // Skip past the code content and closing ```
        const closingIdx = lines.indexOf("```", i + 1);
        if (closingIdx !== -1) i = closingIdx;
      }
      continue;
    }
    if (codeBlock) continue;
    elements.push(renderMarkdownLine(line, i));
  }

  return (
    <div className="p-5 overflow-y-auto max-h-[calc(100vh-200px)]">
      {elements}
    </div>
  );
}

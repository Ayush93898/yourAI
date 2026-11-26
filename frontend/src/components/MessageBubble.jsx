import { X, Copy, Check } from "lucide-react";
import { useState } from "react";
import Markdown from "react-markdown";
import { Children, isValidElement } from "react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function normalizeMathDelimiters(markdown) {
  if (typeof markdown !== "string") return markdown;

  const codeSegments = [];
  const protectedMarkdown = markdown.replace(
    /```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`/g,
    (code) => {
      const token = `SWCODESEGMENT${codeSegments.length}END`;
      codeSegments.push(code);
      return token;
    },
  );

  return protectedMarkdown
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, expression) => `$$\n${expression.trim()}\n$$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, expression) => `$${expression}$`)
    .replace(/SWCODESEGMENT(\d+)END/g, (_, index) => codeSegments[index]);
}

function CopyButton({ code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <button
      type="button"
      aria-label="Copy code"
      onClick={handleCopy}
      className="flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white"
    >
      {copied ? (
        <>
          <Check size={13} className="text-emerald-400" />
          <span className="text-emerald-400">Copied!</span>
        </>
      ) : (
        <>
          <Copy size={13} />
          Copy
        </>
      )}
    </button>
  );
}

function MessageBubble({ role, content, images }) {

  const isUser = role === "user";

  const [lightBox, setLightBox] = useState(null);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-fit min-w-0 max-w-[min(100%,52rem)] overflow-hidden break-words rounded-2xl px-4 py-3 leading-relaxed sm:px-5
      ${
        isUser
          ? "rounded-tr-md border border-indigo-300/10 bg-indigo-400/[0.13] text-slate-100"
          : "rounded-tl-md border border-white/[0.06] bg-[#11141a] text-slate-200"
      }`}
      >
        {images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {images.map((img, i) => (
              <button
                type="button"
                key={i}
                aria-label={`View image ${i + 1}`}
                onClick={() => setLightBox(img)}
                className="cursor-zoom-in overflow-hidden rounded-xl border border-white/10 transition-opacity hover:opacity-90"
              >
                <img
                  src={img}
                  alt={`Message attachment ${i + 1}`}
                  loading="lazy"
                  onError={(e) => e.currentTarget.remove()}
                  className="h-28 w-40 object-cover"
                />
              </button>
            ))}
          </div>
        )}


<Markdown
  remarkPlugins={[remarkGfm, remarkMath]}
  rehypePlugins={[rehypeKatex]}
  components={{
    h1: ({ children }) => (
      <h1 className="mt-8 mb-5 border-b border-white/10 pb-3 text-2xl font-bold tracking-tight text-white first:mt-0">
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2 className="mt-8 mb-4 text-xl font-semibold tracking-tight text-white">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="mt-6 mb-3 text-lg font-semibold text-white">
        {children}
      </h3>
    ),

    h4: ({ children }) => (
      <h4 className="mt-5 mb-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
        {children}
      </h4>
    ),

    p: ({ children }) => (
      <p className="mb-4 text-[14px] leading-7 text-slate-300 last:mb-0 break-words">
        {children}
      </p>
    ),

    ul: ({ children, className }) => (
      <ul
        className={
          className?.includes("contains-task-list")
            ? "my-4 space-y-2"
            : "my-4 list-disc space-y-2 pl-6 marker:text-indigo-400"
        }
      >
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="my-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-indigo-400">
        {children}
      </ol>
    ),

    li: ({ children, className }) => (
      <li
        className={`pl-1 text-[14px] leading-7 text-slate-300 ${
          className?.includes("task-list-item") ? "list-none" : ""
        }`}
      >
        {children}
      </li>
    ),

    input: ({ type, checked }) =>
      type === "checkbox" ? (
        <input
          type="checkbox"
          checked={checked}
          readOnly
          tabIndex={-1}
          className="mr-2 h-4 w-4 translate-y-0.5 rounded accent-indigo-500"
        />
      ) : null,

    blockquote: ({ children }) => (
      <blockquote className="my-5 rounded-r-lg border-l-[3px] border-indigo-500 bg-indigo-500/[0.06] py-3 pl-4 pr-3 text-slate-300 [&>p]:mb-0">
        {children}
      </blockquote>
    ),

    strong: ({ children }) => (
      <strong className="font-semibold text-white">{children}</strong>
    ),

    em: ({ children }) => (
      <em className="italic text-slate-200">{children}</em>
    ),

    del: ({ children }) => (
      <del className="text-slate-500">{children}</del>
    ),

    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-indigo-400 underline decoration-indigo-400/30 underline-offset-4 break-words transition-colors hover:text-indigo-300 hover:decoration-indigo-300"
      >
        {children}
      </a>
    ),

    hr: () => (
      <hr className="my-8 border-0 border-t border-white/10" />
    ),

    img: ({ src, alt, ...props }) => (
      <span className="my-5 block w-fit max-w-full overflow-hidden rounded-xl border border-white/10 bg-[#151820] shadow-lg">
        <img
          {...props}
          src={src}
          alt={alt || "Image"}
          loading="lazy"
          decoding="async"
          className="block max-h-[420px] max-w-full object-contain"
        />
      </span>
    ),

    table: ({ children }) => (
      <div className="my-6 w-full overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full border-collapse text-left text-sm text-slate-300">
          {children}
        </table>
      </div>
    ),

    thead: ({ children }) => (
      <thead className="bg-white/[0.06] text-white">
        {children}
      </thead>
    ),

    tbody: ({ children }) => (
      <tbody className="divide-y divide-white/[0.06]">
        {children}
      </tbody>
    ),

    th: ({ children }) => (
      <th className="whitespace-nowrap border-b border-white/10 px-4 py-3 font-semibold">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="min-w-[100px] px-4 py-3 align-top leading-6">
        {children}
      </td>
    ),

    tr: ({ children }) => (
      <tr className="transition-colors hover:bg-white/[0.04] even:bg-white/[0.015]">
        {children}
      </tr>
    ),

    code: ({ children, className, ...props }) => {
      const isBlock = /language-/.test(className || "");

      if (isBlock) {
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      }

      return (
        <code
          className="rounded-md border border-white/10 bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.88em] text-indigo-300 break-words"
          {...props}
        >
          {children}
        </code>
      );
    },

    pre: ({ children }) => {
      const child = Children.toArray(children).find(isValidElement);

      const rawLanguage =
        child?.props?.className?.match(/language-([\w-]+)/)?.[1] || "text";

      const aliases = {
        js: "javascript",
        ts: "typescript",
        py: "python",
        sh: "bash",
        shell: "bash",
        yml: "yaml",
        md: "markdown",
      };

      const language = aliases[rawLanguage] || rawLanguage;

      const getCodeText = (node) => {
        if (typeof node === "string" || typeof node === "number") {
          return String(node);
        }

        if (Array.isArray(node)) {
          return node.map(getCodeText).join("");
        }

        return "";
      };

      const code = getCodeText(child?.props?.children).replace(/\n$/, "");

      const badgeColors = {
        javascript: "bg-yellow-500/10 text-yellow-400 ring-yellow-500/20",
        jsx: "bg-cyan-500/10 text-cyan-400 ring-cyan-500/20",
        typescript: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
        tsx: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
        python: "bg-green-500/10 text-green-400 ring-green-500/20",
        bash: "bg-purple-500/10 text-purple-400 ring-purple-500/20",
        json: "bg-orange-500/10 text-orange-400 ring-orange-500/20",
        css: "bg-pink-500/10 text-pink-400 ring-pink-500/20",
        html: "bg-red-500/10 text-red-400 ring-red-500/20",
        sql: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
        java: "bg-orange-500/10 text-orange-400 ring-orange-500/20",
      };

      const badgeClass =
        badgeColors[language] ||
        "bg-white/[0.07] text-slate-300 ring-white/10";

      return (
        <div className="group my-5 min-w-0 max-w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0e14]">

          {/* Code Header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
              </div>

              <span
                className={`truncate rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ring-1 ${badgeClass}`}
              >
                {language}
              </span>
            </div>

            <CopyButton code={code} />
          </div>

          {/* Code Body */}
          <div className="overflow-x-auto">
            <SyntaxHighlighter
              language={language === "text" ? undefined : language}
              style={oneDark}
              showLineNumbers
              wrapLongLines={false}
              lineNumberStyle={{
                minWidth: "3em",
                paddingRight: "1em",
                color: "#525866",
                userSelect: "none",
                fontSize: "12px",
              }}
              customStyle={{
                margin: 0,
                padding: "18px 16px",
                background: "#0b0e14",
                fontSize: "13px",
                lineHeight: "1.75",
                minWidth: "100%",
                width: "max-content",
              }}
              codeTagProps={{
                style: {
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                },
              }}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        </div>
      );
    },
  }}
>
  {normalizeMathDelimiters(content)}
</Markdown>



      </div>
      {lightBox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <button
            type="button"
            aria-label="Close image preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/15 hover:text-white sm:right-5 sm:top-5"
            onClick={() => setLightBox(null)}
          >
            <X />
          </button>
          <img
            src={lightBox}
            alt="Expanded message attachment"
            className="max-h-[85dvh] max-w-[92vw] rounded-xl border border-white/10 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export default MessageBubble;

import { useState } from "react";
import {
  PanelRightClose,
  Code2,
  PanelRightOpen,
  Copy,
  Eye,
  Check,
  X,
} from "lucide-react";
import { useSelector } from "react-redux";
import { motion, useReducedMotion } from "motion/react";
import Editor from "@monaco-editor/react";

function Artifact() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, seTtab] = useState("code");
  const [activeFile, setActiveFile] = useState(0); // give indexes
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();


  const { artifacts } = useSelector((state) => state.message);

  if (artifacts.length == 0) return;
  const file = artifacts[0]?.files[activeFile];
  // console.log(file)
  const htmlFile = artifacts[0]?.files?.find((f) => f.name === "index.html");
  const cssFile = artifacts[0]?.files?.find((f) => f.name === "style.css");
  const jsFile = artifacts[0]?.files?.find((f) => f.name === "script.js");

  const canPreview = Boolean(htmlFile);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file?.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Failed to copy artifact file:", error);
    }
  };


  const previewDoc = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
    ${cssFile?.content || ""}
    </style>
  </head>
  <body>
  ${htmlFile?.content || ""}
    <script>
    ${jsFile?.content || ""}
    </script>
  </body>
</html>
`;

  // detect language for monaco editor
  const detectLanguage = (fileName = "") => {
    const name = fileName.toLowerCase();

    if (name.endsWith(".html")) return "html";

    if (name.endsWith(".css")) return "css";

    if (name.endsWith(".js")) return "javascript";

    if (name.endsWith(".jsx")) return "javascript";

    if (name.endsWith(".ts")) return "typescript";

    if (name.endsWith(".tsx")) return "typescript";

    if (name.endsWith(".py") || name.endsWith(".pyw")) return "python";

    if (name.endsWith(".json")) return "json";

    if (name.endsWith(".java")) return "java";

    if (name.endsWith(".c")) return "c";

    if (name.endsWith(".cpp") || name.endsWith(".cc") || name.endsWith(".hpp"))
      return "cpp";

    return "plaintext";
  };

  return (
    <>
      {!mobileOpen && (
        <button
          type="button"
          aria-label="Open artifact panel"
          className="fixed right-4 top-3.5 z-40 flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-[#11141a] px-3 py-2 text-xs font-medium text-slate-200 shadow-lg lg:hidden"
          onClick={() => setMobileOpen(true)}
        >
          <Code2 size={14} />
          Artifact
        </button>
      )}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close artifact panel"
          className="lg:hidden fixed inset-0 z-40 border-0 bg-black/50 p-0 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div
        className={`flex-col overflow-hidden border-l border-white/[0.07] ${mobileOpen ? "fixed inset-0 z-50 flex h-[100dvh] w-full" : "hidden h-full lg:flex"} lg:static lg:inset-auto lg:z-auto lg:shrink-0 lg:transition-[width] lg:duration-300 ${collapsed ? "lg:w-12" : "lg:w-[min(38vw,460px)]"}`}
      >
      {!collapsed || mobileOpen ? (
        <div className="flex h-full flex-col bg-[#0c0e12]">
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-white/[0.07] px-3 sm:gap-3 sm:px-4">
            <button
              type="button"
              aria-label="Collapse artifact panel"
              className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200 lg:flex"
              onClick={() => setCollapsed(true)}
            >
              <PanelRightClose size={16} />
            </button>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-400/15 bg-indigo-400/[0.08]">
                <Code2 className="text-indigo-300" size={14} />
              </div>
              <div className="truncate text-[13px] font-medium text-slate-200">
                {artifacts[0]?.title}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
              type="button"
              aria-label="Copy active file"
              onClick={handleCopy}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-slate-200">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
            {canPreview && (
              <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
                <button
                  type="button"
                  aria-label="Show code"
                  onClick={() => seTtab("code")}
                  aria-pressed={tab === "code"}
                  className={`flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors
  ${tab === "code" ? "bg-indigo-400/[0.14] text-indigo-100" : "text-slate-500 hover:text-slate-200"}`}
                >
                  <Code2 size={11} />
                  <span className="hidden sm:inline">Code</span>
                </button>
                <button
                  type="button"
                  aria-label="Show preview"
                  onClick={() => seTtab("preview")}
                  aria-pressed={tab === "preview"}
                  className={`flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors
  ${tab === "preview" ? "bg-indigo-400/[0.14] text-indigo-100" : "text-slate-500 hover:text-slate-200"}`}
                >
                  <Eye size={11} />
                  <span className="hidden sm:inline">Preview</span>
                </button>
              </div>
            )}
            <button
              type="button"
              aria-label="Close artifact panel"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.05] lg:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <X size={16} />
            </button>
          </div>
          {/* files */}
          {tab === "code" && (
            <div className="flex h-auto border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
              {artifacts[0]?.files?.map((f, index) => (
                <button
                  type="button"
                  key={f?.name || index}
                  aria-pressed={activeFile === index}
                  onClick={() => setActiveFile(index)}
                  className={`relative min-h-10 cursor-pointer whitespace-nowrap border-r border-white/[0.05] bg-transparent px-4 py-2.5 text-[11px] font-medium transition-colors ${activeFile === index ? "text-indigo-300" : "text-slate-500 hover:text-slate-300"}`}
                >
                  {f?.name}
                  {activeFile === index && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full bg-indigo-400" />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-hidden">
            {tab == "preview" && canPreview ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: reduce ? 0 : 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col w-full h-full overflow-hidden  border border-white/[0.08] bg-[#111318] shadow-2xl"
              >
                <iframe
                  title="preview"
                  srcDoc={previewDoc}
                  sandbox="allow-scripts"
                  className="w-full h-full bg-white"
                />
              </motion.div>
            ) : (
              <motion.div
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0 : 0.5 }}
                className="w-full h-full min-h-0"
              >
                <Editor
                  theme="vs-dark"
                  language={detectLanguage(file?.name)}
                  value={file?.content}
                  options={{
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    fontLigatures: true,

                    minimap: {
                      enabled: true,
                      scale: 1,
                      showSlider: "mouseover",
                    },

                    lineNumbers: "on",
                    roundedSelection: true,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,

                    cursorStyle: "line",
                    cursorBlinking: "smooth",
                    cursorSmoothCaretAnimation: "on",

                    smoothScrolling: true,
                    mouseWheelZoom: true,
                    padding: {
                      top: 18,
                      bottom: 18,
                    },

                    bracketPairColorization: {
                      enabled: true,
                    },

                    guides: {
                      indentation: true,
                      bracketPairs: true,
                      highlightActiveIndentation: true,
                    },

                    renderLineHighlight: "all",
                    renderWhitespace: "selection",
                    wordWrap: "on",
                    tabSize: 2,

                    folding: true,
                    foldingHighlight: true,
                    showFoldingControls: "mouseover",

                    suggestOnTriggerCharacters: true,
                    quickSuggestions: true,

                    scrollbar: {
                      verticalScrollbarSize: 8,
                      horizontalScrollbarSize: 8,
                      verticalSliderSize: 8,
                    },

                    overviewRulerBorder: false,
                    hideCursorInOverviewRuler: true,
                  }}
                />
              </motion.div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-full shrink-0 flex-col items-center gap-3 border-l border-white/[0.06] bg-[#0c0e12] py-4">
          <button
            type="button"
            aria-label="Expand artifact panel"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
            onClick={() => setCollapsed(false)}
          >
            <PanelRightOpen size={16} />
          </button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              className="text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap"
              style={{
                writingMode: "vertical-lr",
                transform: "rotate(180deg)",
              }}
            >
              {artifacts[0]?.title}
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default Artifact;

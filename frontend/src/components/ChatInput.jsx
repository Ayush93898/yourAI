import {
  Paperclip,
  Send,
  Zap,
  MessageSquare,
  Code2,
  FileText,
  Presentation,
  ImageIcon,
  Globe,
  X,
  File,
  LoaderCircle,
} from "lucide-react";
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { sendMessage } from "../features/sendMessage.js";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, setArtifacts, setIsLoading } from "../redux/messageSlice.js";
import { createConversation } from "../features/createConversation.js";
import {
  addConversation,
  setConvTitle,
  setSelectedConversation,
} from "../redux/conversationSlice.js";
import { updateConversation } from "../features/updateConversation.js";
import { setUserdata } from "../redux/userSlice.js";

const ChatInput = forwardRef(function ChatInput(_props, ref) {
  const [selectedAgent, setSelectedAgent] = useState("Auto");
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { isLoading } = useSelector((state) => state.message);
  const { userData } = useSelector((state) => state.user);
  const [value, setValue] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const dispatch = useDispatch();
  const fileRef = useRef(null);
  const textareaRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      applySuggestion(prompt, mode) {
        setSelectedAgent(mode);
        setValue(prompt);
        textareaRef.current?.focus();
      },
    }),
    [],
  );

  const handleSendMessage = async () => {
    if ((!value.trim() && !selectedFile) || isLoading) return;

    dispatch(setIsLoading(true));
    try {
      let conversation = selectedConversation;

      if (!conversation) {
        const conv = await createConversation();
        dispatch(setSelectedConversation(conv));
        dispatch(addConversation(conv));
        conversation = conv;
      }

      if (conversation.title === "New Chat" && value.trim()) {
        await updateConversation({
          id: conversation?._id,
          title: value.trim(),
        });

        dispatch(
          setConvTitle({
            conversationId: conversation?._id,
            title: value.trim(),
          }),
        );
      }

      const formData = new FormData();
      formData.append("prompt", value.trim());
      formData.append("conversationId", conversation?._id);
      formData.append("agent", selectedAgent.toLowerCase());

      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      setSelectedFile(null);
      if (fileRef.current) {
        fileRef.current.value = "";
      }

      dispatch(addMessage({ role: "user", content: value.trim() }));
      setValue("");

      const data = await sendMessage(formData);
      if (Number.isFinite(data?.credits) && userData) {
        dispatch(setUserdata({ ...userData, credits: data.credits }));
      }

      dispatch(setArtifacts(data.artifacts || []));

      dispatch(
        addMessage({
          role: "assistant",
          content: data?.answer,
          images: data?.images,
        }),
      );
    } catch (error) {
      console.error("Failed to send message:", error);

      dispatch(
        addMessage({
          role: "assistant",
          content:
            error.response?.data?.message ||
            "I couldn't complete that request. Please try again.",
        }),
      );
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto",
    },
    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat",
    },
    {
      id: "coding",
      icon: Code2,
      label: "Coding",
    },
    {
      id: "pdf",
      icon: FileText,
      label: "PDF",
    },
    {
      id: "ppt",
      icon: Presentation,
      label: "PPT",
    },
    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision",
    },
    {
      id: "search",
      icon: Globe,
      label: "Search",
    },
  ];

  return (
    <div className="w-full border-t border-white/[0.07] bg-[#0c0e12] px-3 py-3 sm:px-5 sm:py-4">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2.5 rounded-2xl border border-white/[0.09] bg-[#11141a] px-3 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.18)] transition-[border-color,box-shadow] duration-200 focus-within:border-indigo-400/30 focus-within:shadow-[0_12px_36px_rgba(0,0,0,0.18),0_0_0_1px_rgba(129,140,248,0.08)] sm:px-4">
        <div
          role="group"
          aria-label="Select assistant mode"
          className="flex w-full flex-wrap gap-1.5"
        >
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.label;
            const Icon = agent.icon;
            return (
              <button
                type="button"
                key={agent.id}
                aria-pressed={isActive}
                onClick={() => setSelectedAgent(agent.label)}
                className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[11px] font-medium transition-[background-color,border-color,color,box-shadow] duration-200 ease-out sm:min-h-9 sm:gap-1.5 sm:px-3 sm:text-xs
                  ${
                    isActive
                      ? "border-white/[0.08] bg-white/[0.08] text-slate-100 shadow-sm shadow-black/20"
                      : "border-transparent bg-transparent text-slate-400 hover:border-white/[0.05] hover:bg-white/[0.04] hover:text-slate-200"
                  }
                  `}
              >
                <Icon
                  size={14}
                  strokeWidth={1.8}
                  className={isActive ? "text-indigo-300" : "text-slate-500"}
                />
                {agent.label}
              </button>
            );
          })}
        </div>

        {selectedFile && (
          <div className="flex w-fit max-w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            {/* File Preview */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/5">
              {selectedFile.type === "application/pdf" ? (
                <FileText size={24} className="text-red-400" />
              ) : selectedFile.type.startsWith("image/") ? (
                <img
                  src={URL.createObjectURL(selectedFile)}
                  alt="Selected image"
                  className="h-full w-full object-cover"
                />
              ) : (
                <File size={24} className="text-slate-400" />
              )}
            </div>

            {/* File Details */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {selectedFile.name}
              </p>

              <p className="text-xs text-slate-500">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>

            {/* Remove File */}
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                fileRef.current.value = "";
              }}
              className="shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white"
              aria-label="Remove selected file"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <textarea
          ref={textareaRef}
          placeholder="Ask Anything..."
          aria-label="Message"
          onChange={(e) => setValue(e.target.value)}
          value={value}
          className="w-full resize-none bg-transparent py-1.5 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-400 scrollbar-none [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={2}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <input
              type="file"
              accept=".pdf,image/*"
              hidden
              ref={fileRef}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setSelectedFile(file);
                }
              }}
            />

            <button
              type="button"
              aria-label="Attach a file"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-transparent bg-transparent text-slate-400 transition-[background-color,border-color,color,transform] duration-200 ease-out hover:border-white/[0.07] hover:bg-white/[0.05] hover:text-slate-100 active:scale-95"
              onClick={() => fileRef.current.click()}
            >
              <Paperclip size={17} strokeWidth={1.8} />
            </button>
          </div>
          <button
            type="button"
            aria-label={isLoading ? "Sending message" : "Send message"}
            aria-busy={isLoading}
            disabled={isLoading || (!value.trim() && !selectedFile)}
            onClick={handleSendMessage}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border border-transparent transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-95 ${
              isLoading
                ? "cursor-wait bg-white/[0.06] text-slate-300"
                : value.trim() || selectedFile
                ? "cursor-pointer bg-indigo-400 text-slate-950 shadow-sm shadow-indigo-950/40 hover:bg-indigo-300 hover:shadow-indigo-950/50"
                : "cursor-not-allowed bg-white/[0.04] text-slate-600"
            }`}
          >
            {isLoading ? (
              <LoaderCircle size={16} strokeWidth={1.9} className="animate-spin" />
            ) : (
              <Send size={16} strokeWidth={1.9} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

export default ChatInput;

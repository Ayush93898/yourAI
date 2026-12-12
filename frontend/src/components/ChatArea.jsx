import Navbar from "./Navbar";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef } from "react";
import { getMessages } from "../features/getMessages";
import { setArtifacts, setMessages } from "../redux/messageSlice";

function ChatArea() {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const composerRef = useRef(null);
  const dispatch = useDispatch()

  const handleSuggestionClick = ({ prompt, mode }) => {
    composerRef.current?.applySuggestion(prompt, mode);
  };

  useEffect(() => {
    if (!selectedConversation || selectedConversation.title === "New Chat") {
      return;
    }

    let cancelled = false;
    const loadMessages = async () => {
      try {
        const data = await getMessages(selectedConversation._id);
        if (cancelled) return;

        dispatch(setMessages(data));
        const latestArtifactMessage = [...data]
          .reverse()
          .find((message) => message.artifacts?.length > 0);
        dispatch(setArtifacts(latestArtifactMessage?.artifacts || []));
      } catch (error) {
        console.error("Failed to load conversation messages:", error);
      }
    };

    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [dispatch, selectedConversation]);
  return (
    <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-[#0c0e12]">
      <Navbar />
      <MessageList onSuggestionClick={handleSuggestionClick} />
      <ChatInput ref={composerRef} />
    </main>
  );
}

export default ChatArea;

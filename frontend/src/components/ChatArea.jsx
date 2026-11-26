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
  const disptach = useDispatch()

  const handleSuggestionClick = ({ prompt, mode }) => {
    composerRef.current?.applySuggestion(prompt, mode);
  };

  useEffect(() => {
    const getMessage = async (params) => {
      if (selectedConversation) {
        if(selectedConversation.title == "New Chat"){
          return
        }
        const data = await getMessages(selectedConversation._id);
        disptach(setMessages(data))
        const latestArtifactmessage = [...data].reverse().find(msg => msg.artifacts && msg.artifacts.length > 0)
        disptach(setArtifacts(latestArtifactmessage?.artifacts || []))
      }
    };
    getMessage()
  },[selectedConversation?._id]);
  return (
    <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-[#0c0e12]">
      <Navbar />
      <MessageList onSuggestionClick={handleSuggestionClick} />
      <ChatInput ref={composerRef} />
    </main>
  );
}

export default ChatArea;

import { useSelector } from "react-redux";
import MessageBubble from "./MessageBubble";
import LoadingAnimation from "./LoadingAnimation";
import { useRef, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import WelcomeHero from "./WelcomeHero.jsx";

function MessageList({ onSuggestionClick }) {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages, isLoading } = useSelector((state) => state.message);
  const { userData } = useSelector((state) => state.user);
  const reduce = useReducedMotion();
  const isWelcome = messages.length === 0 || !selectedConversation;
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isWelcome) return;

    requestAnimationFrame(() => {
      bottomRef.current.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "end",
      });
    });
  }, [messages?.length, isLoading, reduce, isWelcome]);

  return (
    <div
      className={`min-h-0 flex-1 overflow-y-auto px-4 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 lg:px-8 ${
        isWelcome ? "flex flex-col" : "space-y-6"
      }`}
    >
      {isWelcome ? (
        <WelcomeHero
          userData={userData}
          onSuggestionClick={onSuggestionClick}
        />
      ) : (
        <div className="mx-auto w-full max-w-4xl space-y-7">
          {messages.map((msg, idx) => (
            <div key={`${msg?.role}-${idx}`}>
              <MessageBubble
                role={msg?.role}
                content={msg?.content}
                images={msg?.images || []}
              />
            </div>
          ))}

          {isLoading && <LoadingAnimation />}
        </div>
      )}
      <div
        ref={bottomRef}
        className={isWelcome ? "h-0 shrink-0" : ""}
      />
    </div>
  );
}

export default MessageList;

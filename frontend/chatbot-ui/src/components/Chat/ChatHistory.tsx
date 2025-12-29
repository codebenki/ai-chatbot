import { useEffect, useRef } from "react";
import type { Message } from "../../types/chat";

type Props = {
  messages: Message[];
};

export default function ChatHistory({ messages }: Props) {
  const latestChat = useRef<HTMLDivElement | null>(null);

  //scroll to latest chat
  useEffect(() => {
    latestChat.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col gap-3 p-4 overflow-y-auto">
      {messages.map((m, i) => {
        const isUser = m.role === "User";

        return (
          <div
            key={i}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`
                max-w-3xl rounded-lg px-4 py-2 text-sm
                ${
                  isUser
                    ? "bg-primary text-primary-content"
                    : "bg-base-200 text-base-content"
                }
              `}
            >
              {m.content}
            </div>
          </div>
        );
      })}
      <div ref={latestChat}></div>
    </div>
  );
}

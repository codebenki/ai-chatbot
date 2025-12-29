import { useState } from "react";
import ChatHistory from "./ChatHistory";
import ChatBox from "./ChatBox";
import type { Message } from "../../types/chat";

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  return (
    <>
      <div className="flex h-screen justify-center">
        <div className="flex h-full flex-col w-[85vw]">
          <div className="flex-1 overflow-y-auto">
            <ChatHistory messages={messages} />
          </div>
          <ChatBox addMessage={addMessage} />
        </div>
      </div>
    </>
  );
}

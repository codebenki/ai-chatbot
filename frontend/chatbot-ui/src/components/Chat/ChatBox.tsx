import { useRef, useState } from "react";
import type { Message } from "../../types/chat";

type Props = {
  addMessage: (m: Message) => void;
};

const MAX_TEXTAREA_HEIGHT = 200;

export default function ChatBox({ addMessage }: Props) {
  const [loading, setLoading] = useState(false);
  const [chatData, setChatData] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  //resize text area
  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "auto";

    const newHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
    el.style.height = `${newHeight}px`;

    el.style.overflowY =
      el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  //submit client content to api
  const handleSubmit = async () => {
    if (!chatData.trim() || loading) return;

    setLoading(true);

    addMessage({
      role: "User",
      content: chatData,
    });

    try {
      const response = await fetch("http://127.0.0.1:8000/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: chatData }),
      });

      const data = await response.json();

      addMessage({
        role: "AI",
        content: data,
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
      setChatData("");

      // Reset height after send
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.overflowY = "hidden";
      }
    }
  };

  return (
    <div className="p-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <fieldset className="fieldset flex gap-2 bg-base-200 border-base-300 rounded-box border p-4">
          <textarea
            ref={textareaRef}
            rows={1}
            className="textarea textarea-bordered w-full resize-none"
            placeholder="Start Typing..."
            value={chatData}
            onChange={(e) => {
              setChatData(e.target.value);
              autoResize();
            }}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />

          <button type="submit" className="btn btn-neutral" disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </fieldset>
      </form>
    </div>
  );
}

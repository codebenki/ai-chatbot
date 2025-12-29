import { useState } from "react";
import type { Message } from "../../types/chat";

type Props = {
  addMessage: (m: Message) => void;
};

export default function ChatBox({ addMessage }: Props) {
  const [loading, setLoading] = useState(false);
  const [chatData, setChatData] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!chatData.trim()) return;

    setLoading(true);

    //show client message
    addMessage({
      role: "User",
      content: chatData,
    });

    try {
      const response = await fetch("http://127.0.0.1:8000/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: chatData,
        }),
      });

      const data = await response.json();

      //show AI response
      addMessage({
        role: "AI",
        content: data,
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
      setChatData("");
    }
  };

  return (
    <div className="p-2">
      <form onSubmit={handleSubmit}>
        <fieldset className="fieldset flex justify-between bg-base-200 border-base-300 rounded-box border p-4">
          <input
            type="text"
            className="input w-full"
            placeholder="Message"
            value={chatData}
            onChange={(e) => setChatData(e.target.value)}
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

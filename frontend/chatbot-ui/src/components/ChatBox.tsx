import { useState } from "react";

function ChatBox() {
  const [loading, setLoading] = useState(false);
  const [chatData, setChatData] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    if (!chatData.trim()) return;

    await fetch("http://127.0.0.1:8000/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: chatData }),
    })
      .then((response) => response.json())
      .then((data) => {
        alert(data);
      })
      .catch((error) => {
        console.error("Error: ", error);
      });
    setLoading(false);
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
          <input
            type="text"
            className="input"
            placeholder="Message"
            value={chatData}
            onChange={(e) => setChatData(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-neutral mt-4"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </fieldset>
      </form>
    </>
  );
}

export default ChatBox;

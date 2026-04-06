import { useEffect, useState } from "react";
import "./App.css";
import {
  createMessage,
  deleteMessageById,
  fetchMessages,
  pinMessageById,
} from "./services/api";
import { connectSocket, disconnectSocket, getSocket } from "./services/socket";

const CURRENT_USER_ID = "user-1";

function App() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const data = await fetchMessages(CURRENT_USER_ID);
        setMessages(data);
      } catch (error) {
        console.error("Failed to load messages:", error);
      }
    };

    loadMessages();
    connectSocket();

    const socket = getSocket();
    if (socket) {
      socket.on("message:created", (newMessage) => {
        setMessages((prev) => [newMessage, ...prev]);
      });

      socket.on("message:deleted", ({ message }) => {
        if (!message) return;
        setMessages((prev) =>
          prev.filter((item) => item._id !== message._id || !message.isDeletedForEveryone)
        );
      });

      socket.on("message:pinned", (updatedMessage) => {
        setMessages((prev) =>
          prev.map((item) => (item._id === updatedMessage._id ? updatedMessage : item))
        );
      });
    }

    return () => {
      if (socket) {
        socket.off("message:created");
        socket.off("message:deleted");
        socket.off("message:pinned");
      }
      disconnectSocket();
    };
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    const value = content.trim();
    if (!value || loading) return;

    setLoading(true);
    try {
      await createMessage(value);
      setContent("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, type) => {
    try {
      await deleteMessageById(id, type, CURRENT_USER_ID);
      if (type === "me") {
        setMessages((prev) => prev.filter((message) => message._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete message:", error);
    }
  };

  const handlePin = async (id, pinned) => {
    try {
      const updated = await pinMessageById(id, !pinned);
      setMessages((prev) => prev.map((item) => (item._id === id ? updated : item)));
    } catch (error) {
      console.error("Failed to pin message:", error);
    }
  };

  return (
    <main className="chat-container">
      <h1>Chat</h1>

      <section className="message-list">
        {messages.length === 0 ? (
          <p className="empty">No messages yet.</p>
        ) : (
          messages.map((message) => (
            <article key={message._id} className="message-item">
              <div className="message-row">
                <p>{message.content}</p>
                {message.isPinned && <span className="pin-badge">Pinned</span>}
              </div>
              <div className="actions">
                <button onClick={() => handlePin(message._id, message.isPinned)}>
                  {message.isPinned ? "Unpin" : "Pin"}
                </button>
                <button onClick={() => handleDelete(message._id, "me")}>Delete me</button>
                <button onClick={() => handleDelete(message._id, "everyone")}>
                  Delete everyone
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <form className="input-row" onSubmit={handleSend}>
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type a message"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </main>
  );
}

export default App;

"use client";

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import {
  getOrCreateSession,
  getMessages,
} from "@/actions/chatSession-action";

export default function ChatWithAdmin() {
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const initChat = async () => {
      const res = await getOrCreateSession();
      if (!res.ok || !res.data?.session?.sessionId) return;

      const sess = res.data.session;
      setSession(sess);

      const msgRes = await getMessages(sess.sessionId);
      if (msgRes.ok && Array.isArray(msgRes.data.messages)) {
        setMessages(msgRes.data.messages);
        scrollToEnd();
      }

      // SOCKET
      const socket = io("http://localhost:5000", { withCredentials: true });
      socketRef.current = socket;

      socket.on("connect", () => {
        socket.emit("joinSession", sess.sessionId);
      });

      socket.on("newMessage", (msg) => {
        if (msg.sessionId === sess.sessionId) {
          setMessages((prev) => [...prev, msg]);
          scrollToEnd();
        }
      });
    };

    initChat();

    return () => socketRef.current?.disconnect();
  }, []);

  const scrollToEnd = () =>
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

  const handleSendMessage = () => {
    if (!input.trim() || !socketRef.current || !session) return;

    socketRef.current.emit("sendMessage", {
      sender: session.userId ? "USER" : "GUEST",
      message: input,
      sessionId: session.sessionId,
    });

    setInput("");
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 h-full">

      {/* CHAT CONTENT */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((m) => {
          const isUser = m.sender === "USER" || m.sender === "GUEST";

          return (
            <div
              key={m.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] px-3 py-2 rounded-2xl shadow-sm text-sm leading-relaxed
                ${isUser
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white border border-gray-200 text-gray-900 rounded-bl-none"
                }`}
              >
                <span className="block font-semibold text-xs opacity-70 mb-1">
                  {m.sender}
                </span>
                {m.message}
                <div className="text-[10px] opacity-60 mt-1 text-right">
                  {new Date(m.createdAt).toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* INPUT */}
      <div className="p-3 border-t bg-white flex items-center gap-2">
  <input
    type="text"
    className="flex-1 px-4 py-2 rounded-xl border border-gray-300 
               bg-white text-gray-900 
               placeholder-gray-500 
               focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm"
    placeholder="Nhắn tin với Admin..."
    value={input}
    onChange={(e) => setInput(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
  />

  <button
    className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition"
    onClick={handleSendMessage}
  >
    Gửi
  </button>
</div>

    </div>
  );
}

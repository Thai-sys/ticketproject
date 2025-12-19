"use client";

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import { getMessageByAdmin, getMessages, closeSession } from "@/actions/chatSession-action";

export default function ChatModelAdmin({ onClose }) {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const selectedSessionRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");

  const socketRef = useRef(null);
  const chatEndRef = useRef(null);

  // Load sessions
  useEffect(() => {
    async function loadSessions() {
      const res = await getMessageByAdmin();
      if (res?.ok) {
        setSessions(
          res.data.map((s) => ({
            id: s.sessionId,
            name: `Session ${s.sessionId}`,
            hasNew: false,
          }))
        );
      }
    }
    loadSessions();
  }, []);

  // SOCKET realtime
  useEffect(() => {
    const socket = io("http://localhost:5000", { withCredentials: true });
    socketRef.current = socket;

    socket.on("connect", () => socket.emit("joinAdmin"));

    socket.on("newMessage", (msg) => {
      setSessions((prev) => {
        if (!prev.some((s) => s.id === msg.sessionId)) {
          return [
            ...prev,
            { id: msg.sessionId, name: `Session ${msg.sessionId}`, hasNew: true },
          ];
        }
        return prev.map((s) =>
          s.id === msg.sessionId ? { ...s, hasNew: true } : s
        );
      });

      if (selectedSessionRef.current === msg.sessionId) {
        setMessages((prev) => [...prev, msg]);
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    });

    return () => socket.disconnect();
  }, []);

  const handleSelectSession = async (sessId) => {
    setSelectedSession(sessId);
    selectedSessionRef.current = sessId;

    setSessions((prev) =>
      prev.map((s) => (s.id === sessId ? { ...s, hasNew: false } : s))
    );

    const res = await getMessages(sessId);
    if (res.ok) setMessages(res.data.messages || []);
  };

  const handleSendMessage = () => {
    if (!newMsg || !selectedSessionRef.current) return;

    const msg = {
      sender: "ADMIN",
      message: newMsg,
      sessionId: selectedSessionRef.current,
      createdAt: new Date().toISOString(),
    };

    socketRef.current.emit("sendMessage", msg);
    setNewMsg("");

    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCloseSession = async () => {
    const sessId = selectedSessionRef.current;
    if (!sessId) return;

    const res = await closeSession(sessId);
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== sessId));
      setSelectedSession(null);
      selectedSessionRef.current = null;
      setMessages([]);
    }
  };

return (
  <div className="fixed bottom-6 right-6 w-96 h-[520px] bg-white rounded-2xl shadow-lg border flex flex-col z-50 overflow-hidden">

    {/* HEADER */}
    <div className="bg-gradient-to-r from-red-600 to-red-500 text-white py-2 px-3 text-sm font-semibold flex justify-between items-center rounded-t-2xl">
      <span>Admin</span>
      <div className="flex items-center gap-2">
        {selectedSession && (
          <button
            onClick={handleCloseSession}
            className="bg-white text-red-600 px-2 py-0.5 rounded-full text-xs shadow hover:bg-gray-100"
          >
             Đóng phiên
          </button>
        )}
        <button className="text-lg leading-none" onClick={onClose}>✕</button>
      </div>
    </div>

    {/* SESSION LIST */}
    <div className="flex border-b px-2 py-1 bg-gray-50 overflow-x-auto">
      {sessions.map((s) => (
        <button
          key={s.id}
          className={`relative px-3 py-1.5 mr-2 rounded-lg text-xs font-semibold transition border
            ${s.id === selectedSession
              ? "bg-red-300 border-red-500 text-red-800"
              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-200"
            }`}
          onClick={() => handleSelectSession(s.id)}
        >
          {s.name}
          {s.hasNew && (
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-600 rounded-full" />
          )}
        </button>
      ))}
    </div>

    {/* CHAT CONTENT */}
    <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-100">
      {messages.map((m) => {
        const isAdmin = m.sender === "ADMIN";
        const isUser = m.sender === "USER";

        const bubbleColor = isAdmin
          ? "bg-red-600 text-white"
          : isUser
          ? "bg-blue-500 text-white"
          : "bg-green-500 text-white";

        const align = isAdmin ? "justify-end" : "justify-start";

        return (
          <div key={m.id} className={`flex ${align}`}>
            <div
              className={`max-w-[70%] px-3 py-1.5 rounded-xl shadow-sm ${bubbleColor}
              ${isAdmin ? "rounded-br-none" : "rounded-bl-none"}`}
            >
              <div className="text-[10px] font-semibold opacity-80 mb-0.5">
                {m.sender}
              </div>

              <div className="text-sm">{m.message}</div>

              <div className="text-[9px] opacity-70 mt-0.5 text-right">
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
    <div className="p-2 bg-white border-t flex gap-2 items-center">
      <input
        className="flex-1 px-3 py-1.5 text-sm rounded-full border border-gray-300 shadow-sm focus:ring-2 focus:ring-red-400 outline-none"
        value={newMsg}
        onChange={(e) => setNewMsg(e.target.value)}
        placeholder="Nhập tin nhắn..."
        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
      />
      <button
        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 text-sm rounded-full shadow"
        onClick={handleSendMessage}
      >
        Gửi
      </button>
    </div>

  </div>
);

}

"use client";

import { useState, useEffect, useRef } from "react";
import FilterChat from "@/app/_components/filter-chat";
import QuestionModelStatic from "./question-static-model";
import QuestionModelDynamic from "./question-dynamic-model";
import ChatWithBot from "./chat-with-bot";
import ChatWithAdmin from "./chat-with-admin";
import { getMessages, deleteOldMessages, sendMessage, sendDynamicMessage } from "@/actions/chat-action";

export default function ChatModel({ onClose, sessionId }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const [chatMode, setChatMode] = useState("bot"); // "bot" | "admin"
  const [filterType, setFilterType] = useState("static");
  const [showQuestions, setShowQuestions] = useState(true); // state quản lý hiển thị QuestionModel

  useEffect(() => {
    const initChat = async () => {
      await deleteOldMessages();
      const res = await getMessages();
      if (res.ok) {
        const list = Array.isArray(res.data) ? res.data : res.data?.data;
        setMessages(list.map((m) => ({ ...m, createdAt: m.createdAt ?? new Date().toISOString() })));
      }
    };
    initChat();
  }, []);

  const handleSendQuestion = async (payload, type) => {
    setLoading(true);
    try {
      if (type === "static") {
        const res = await sendMessage(payload, type);
        if (res.ok) {
          const { userMessage, botMessage } = res.data;
          setMessages((prev) => [
            ...prev,
            { id: `user-${Date.now()}`, sender: "USER", message: userMessage.message, createdAt: new Date().toISOString() },
            { id: `bot-${Date.now()}`, sender: "BOT", message: botMessage.message, createdAt: new Date().toISOString() },
          ]);
        }
      } else {
        const res = await sendDynamicMessage(payload);
        if (res.ok) {
          setMessages((prev) => [
            ...prev,
            { id: `user-${Date.now()}`, sender: "USER", message: payload.message, createdAt: new Date().toISOString() },
            { id: `bot-${Date.now()}`, sender: "BOT", message: res.data?.botMessage || "Đang trả lời...", createdAt: new Date().toISOString() },
          ]);
        }
      }

      // Ẩn QuestionModel sau khi gửi xong
      setShowQuestions(false);
    } finally {
      setLoading(false);
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-80 h-[520px] bg-white rounded-2xl shadow-lg border flex flex-col overflow-hidden z-50">
      {/* Header */}
      <div className="bg-blue-600 text-white py-3 px-4 text-lg font-semibold flex justify-between items-center">
        <span>Tin nhắn</span>
        <button onClick={onClose} className="text-white hover:text-gray-200 text-xl leading-none">✕</button>
      </div>

      {/* Chọn Chat Mode */}
      <div className="flex border-b bg-white">
        <button
          className={`flex-1 py-1.5 text-center text-sm font-medium relative 
            ${chatMode === "bot"
              ? "text-blue-600 after:absolute after:bottom-0 after:left-1/4 after:right-1/4 after:h-0.5 after:bg-blue-600"
              : "text-gray-500 hover:text-blue-600"
            }`}
          onClick={() => setChatMode("bot")}
        >
          🤖 Hỗ trợ
        </button>
        <button
          className={`flex-1 py-1.5 text-center text-sm font-medium relative 
            ${chatMode === "admin"
              ? "text-blue-600 after:absolute after:bottom-0 after:left-1/4 after:right-1/4 after:h-0.5 after:bg-blue-600"
              : "text-gray-500 hover:text-blue-600"
            }`}
          onClick={() => setChatMode("admin")}
        >
          🧑🏻‍💻 Nhắn tin
        </button>
      </div>

      {/* Filter và QuestionModel chỉ hiển thị khi chatMode === "bot" */}
      {chatMode === "bot" && (
        <>
          <FilterChat filterType={filterType} onChange={(type) => { setFilterType(type); setShowQuestions(true); }} loading={loading} />
          {showQuestions && filterType === "static" && (
            <QuestionModelStatic type={filterType} onSendMessage={handleSendQuestion} />
          )}
          {showQuestions && filterType === "dynamic" && (
            <QuestionModelDynamic type={filterType} onSendMessage={handleSendQuestion} />
          )}
        </>
      )}

      {/* Chat Content */}
      {chatMode === "bot" && <ChatWithBot messages={messages} chatEndRef={chatEndRef} />}
      {chatMode === "admin" && (
  <div className="flex-1 overflow-hidden">
    <ChatWithAdmin sessionId={sessionId} />
  </div>
)}

    </div>
  );
}

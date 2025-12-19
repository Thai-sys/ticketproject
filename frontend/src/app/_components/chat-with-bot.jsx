"use client";

import { motion } from "framer-motion";

export default function ChatWithBot({ messages, chatEndRef }) {
  const renderMessage = (msg) => {
    if (!msg) return "";
    let text = "";
    if (typeof msg === "string") text = msg;
    else if (typeof msg === "object") text = msg.message || JSON.stringify(msg);
    else text = String(msg);
    return text.replace(/\.\s*/g, ".\n");
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
      {messages.length === 0 ? (
        <p className="text-gray-400 text-center mt-10">Chưa có tin nhắn nào...</p>
      ) : (
        messages.map((m) => {
          const isUserMessage = m.sender === "USER" || m.sender === "GUEST";
          const bgColor = isUserMessage
            ? "bg-blue-500 text-white rounded-br-none"
            : "bg-gray-200 text-gray-900 rounded-bl-none";

          return (
            <motion.div
              key={m.id}
              className={`flex ${isUserMessage ? "justify-end" : "justify-start"}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col max-w-[75%]">
                <div
                  className={`px-3 py-2 rounded-2xl text-sm shadow-sm ${bgColor}`}
                  style={{ whiteSpace: "pre-line", lineHeight: 1.3 }}
                >
                  {renderMessage(m.message)}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-1">
                  {new Date(m.createdAt).toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </motion.div>
          );
        })
      )}
      <div ref={chatEndRef} />
    </div>
  );
}

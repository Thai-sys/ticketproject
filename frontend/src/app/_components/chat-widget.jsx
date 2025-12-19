"use client";

import { useState } from "react";
import ChatModel from "@/app/_components/chat-model";
import { MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Nút mở chat */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="chat-button"
            className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition z-50"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.25 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Mở chat"
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Khung chat */}
      <AnimatePresence>
        {open && (
          <ChatModel key="chat-model" onClose={() => setOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

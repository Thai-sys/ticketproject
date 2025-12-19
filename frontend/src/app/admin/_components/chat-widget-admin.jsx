"use client";

import { useState } from "react";
import ChatModelAdmin from "./chat-model-admin";
import { MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatWidgetAdmin() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Nút mở chat */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="chat-button-admin"
            className="fixed bottom-6 right-6 bg-red-600 text-white p-4 rounded-full shadow-lg hover:bg-red-700 transition z-50"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.25 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Mở chat admin"
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Khung chat */}
      <AnimatePresence>
        {open && (
          <ChatModelAdmin key="chat-model-admin" onClose={() => setOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

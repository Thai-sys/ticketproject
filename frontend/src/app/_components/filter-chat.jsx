// FilterChat.jsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function FilterChat({ onSend, onChange, loading, filterType }) {
  const [openFilter, setOpenFilter] = useState(false);

  const handleSelect = (type) => {
    if (loading) return;
    setOpenFilter(false);
    if (onChange) onChange(type);
    if (onSend) onSend(type);
  };

  const handleClear = () => {
    if (loading) return;
    if (onChange) onChange(null);
    if (onSend) onSend(null);
  };

  return (
    <div className="relative flex justify-start items-center gap-2 p-2 bg-transparent">
      <motion.button
        onClick={() => setOpenFilter(!openFilter)}
        className="px-3 py-1 bg-blue-50 text-blue-800 rounded-lg text-sm font-medium hover:bg-blue-100"
        whileTap={{ scale: 0.95 }}
      >
        {filterType
          ? filterType === "static"
            ? "Hỗ trợ"
            : "Câu hỏi thường gặp"
          : "Hỏi đáp"}
      </motion.button>

      {filterType && (
        <button
          onClick={handleClear}
          className="ml-1 px-2 py-1 text-xs text-black rounded hover:bg-gray-200"
          title="Clear filter"
        >
          ✕
        </button>
      )}

      {/* Dropdown nổi lên */}
      <AnimatePresence>
        {openFilter && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-1 left-0 w-64 bg-white flex flex-col z-50 shadow-md rounded-lg overflow-hidden"
          >
            <button
              onClick={() => handleSelect("static")}
              className={`px-4 py-2 text-left text-sm ${
                filterType === "static"
                  ? "bg-blue-600 text-white"
                  : "hover:bg-blue-100 text-blue-800"
              }`}
            >
              Hỗ trợ
            </button>
            <button
              onClick={() => handleSelect("dynamic")}
              className={`px-4 py-2 text-left text-sm ${
                filterType === "dynamic"
                  ? "bg-blue-600 text-white"
                  : "hover:bg-blue-100 text-blue-800"
              }`}
            >
              Câu hỏi thường gặp
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

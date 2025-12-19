"use client";

import { motion } from "framer-motion";

export default function ScreenDisplay() {
  return (
    <div className="relative w-full max-w-3xl mb-12 text-center">
      <motion.div
        initial={{ scaleX: 0.8, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="w-4/5 mx-auto h-4 bg-gradient-to-r from-red-700 via-red-500 to-red-700 
                   rounded-t-2xl shadow-[0_0_20px_rgba(255,0,0,0.5)]"
      ></motion.div>
      <p className="text-gray-400 mt-2 text-sm tracking-wider">MÀN HÌNH</p>
    </div>
  );
}

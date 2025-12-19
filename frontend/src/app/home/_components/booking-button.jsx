"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export const BookingButton = ({ movieId, label = "Đặt vé", className = "" }) => {
  const router = useRouter();

  const handleClick = (e) => {
    e.stopPropagation(); // Ngăn click lan ra div cha
    if (!movieId) return; // fallback nếu không có movieId
    router.push(`/home/movie-showtime/${movieId}`);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-block ${className}`}
    >
      <Button
        onClick={handleClick}
        className="px-6 py-3 bg-gradient-to-r from-red-600 to-black text-white font-semibold rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition-transform duration-300"
      >
        {label}
      </Button>
    </motion.div>
  );
};

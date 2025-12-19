"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export const DetailButton = ({ movieId, label = "Xem Chi Tiết", className = "" }) => {
  const router = useRouter();
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-block ${className}`}
    >
      <Button
        onClick={() => router.push(`/home/moviedetails/${movieId}`)}
        className="px-6 py-3 bg-gradient-to-r from-gray-800 via-red-700 to-black text-white font-semibold rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition-transform duration-300"
      >
        {label}
      </Button>
    </motion.div>
  );
};

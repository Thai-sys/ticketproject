"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function SelectedSeats({ selectedSeats, totalPrice, onBooking }) {
  if (selectedSeats.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-gray-700 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-white shadow-lg"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold text-gray-300">Ghế đã chọn:</span>
        {selectedSeats.map((seat) => (
          <span
            key={seat.seatId}
            className="bg-yellow-500 text-black px-2 py-1 rounded text-sm font-semibold"
          >
            {seat.row}{seat.seatNumber}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-6">
        <span className="font-semibold text-lg">
          Tổng: {totalPrice.toLocaleString()} VND
        </span>
        <Button
          onClick={onBooking}
          className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-xl"
        >
          Xác nhận đặt vé
        </Button>
      </div>
    </motion.div>
  );
}

"use client";

import { useState } from "react";
import { createTicket } from "@/actions/ticket-action";
import { toast } from "react-hot-toast";

export default function BookingButton({ bookingData, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleBooking = async () => {
    if (!bookingData) {
      toast.error("Thiếu thông tin đặt vé!");
      return;
    }

    setLoading(true);
    try {
     
      const res = await createTicket(bookingData);

      if (res.ok) {
        // Không hiển thị thông báo thành công nữa
        if (onSuccess) onSuccess({ id: res.data.bookingId });
      } else {
        toast.error(res.message || "Đặt vé thất bại!");
      }
    } catch (error) {
      toast.error("Lỗi hệ thống khi đặt vé!");
      console.error("Booking error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBooking}
      disabled={loading}
      className={`w-full py-2 font-semibold rounded text-white transition ${
        loading
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700"
      }`}
    >
      {loading ? "Đang đặt vé..." : "Đặt vé"}
    </button>
  );
}

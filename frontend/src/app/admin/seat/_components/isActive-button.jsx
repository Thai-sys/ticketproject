"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { toggleSeat } from "@/actions/seat-action";
import { useState } from "react";
import { Lock, Unlock } from "lucide-react";

export default function SeatActiveButton({ seat, onUpdated }) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    try {
      setLoading(true);
      const res = await toggleSeat(seat.seatId, !seat.isActive);

      if (res.ok) {
        toast.success("Cập nhật trạng thái ghế thành công!");
        onUpdated?.();
      } else {
        toast.error(res.message || "Cập nhật thất bại!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  const activeClass =
    "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30";

  const inactiveClass =
    "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30";

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center gap-2 transition ${
        seat.isActive ? activeClass : inactiveClass
      }`}
    >
      {loading ? (
        "Đang cập nhật..."
      ) : seat.isActive ? (
        <>
          <Lock className="w-4 h-4" /> Khóa
        </>
      ) : (
        <>
          <Unlock className="w-4 h-4" /> Kích hoạt
        </>
      )}
    </Button>
  );
}

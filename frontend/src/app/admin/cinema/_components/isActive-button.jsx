"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { toggleActiveCinema } from "@/actions/cinema-action";
import { Lock, Unlock } from "lucide-react";

export default function IsActiveButton({ cinemaId, isActive, onUpdated }) {
  const handleToggle = async () => {
  try {
    const res = await toggleActiveCinema(cinemaId, !isActive);

    if (!res.ok) {
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    onUpdated?.();
  } catch (error) {
    toast.error("Có lỗi xảy ra khi thay đổi trạng thái rạp");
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
      onClick={handleToggle}
      className={`flex items-center gap-2 transition ${
        isActive ? activeClass : inactiveClass
      }`}
    >
      {isActive ? (
        <>
          <Lock className="w-4 h-4" /> Vô hiệu hóa
        </>
      ) : (
        <>
          <Unlock className="w-4 h-4" /> Kích hoạt
        </>
      )}
    </Button>
  );
}

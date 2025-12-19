"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { activeUser } from "@/actions/user-action";
import { Lock, Unlock } from "lucide-react";

export default function ActiveToggleButton({ userId, isActive }) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    try {
      setLoading(true);
      const res = await activeUser(userId, isActive);
      if (res.ok) {
        toast.success(
          isActive
            ? "Đã khóa tài khoản người dùng!"
            : "Đã kích hoạt lại tài khoản!"
        );
      } else {
        toast.error(res.message || "Thao tác thất bại!");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái!");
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
      variant="ghost"
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-2 transition ${
        isActive ? activeClass : inactiveClass
      }`}
    >
      {loading ? (
        "Đang xử lý..."
      ) : isActive ? (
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

"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { LogOut, User, Settings, Key, LogIn,CalendarClock, Ticket, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { currentUser, logout } from "@/actions/auth-action";
import { toast } from "sonner";

export const ProfileButton = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);

  const fetchUser = async () => {
    const res = await currentUser();
    if (res?.ok && res?.data?.user) {
      setUser(res.data.user);
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const refreshUser = () => {
    fetchUser();
    toast.success("Đã làm mới thông tin người dùng");
  };

  const handleLogout = async () => {
    try {
      const res = await logout();
      if (res?.ok) {
        toast.success(res?.message || "Đăng xuất thành công!");
      } else {
        toast.error(res?.message || "Đăng xuất thất bại!");
      }
      router.push("/login");
    } catch (err) {
      console.error("Lỗi khi đăng xuất:", err);
      toast.error("Lỗi hệ thống, vui lòng thử lại sau!");
    }
  };

  if (!user) {
    return (
      <Button
        onClick={() => router.push("/login")}
        className="bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white rounded-lg transition flex items-center gap-2"
      >
        <LogIn className="w-4 h-4" />
        Đăng nhập
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          className="relative bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white rounded-lg transition"
        >
          <User className="h-5 w-5" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        alignOffset={10}
        sideOffset={10}
        className="w-56 bg-black/90 border border-red-700 text-white shadow-lg rounded-xl p-3"
      >
        {/* --- Thông tin người dùng --- */}
        <div className="pb-3 border-b border-red-700/50 flex items-center justify-between">
          <div>
            <div className="font-semibold text-red-500">
              {user?.fullName || "Người dùng"}
            </div>
            <div className="text-xs text-gray-400">
              {user?.email || "user@example.com"}
            </div>
          </div>
          {/* Nút làm mới */}
          <Button
            size="sm"
            variant="ghost"
            onClick={refreshUser}
            className="text-gray-400 hover:text-red-400"
            title="Làm mới"
          >
            <RefreshCcw className="w-4 h-4" />
          </Button>
        </div>

        {/* --- Các hành động --- */}
        <div className="flex flex-col gap-2 mt-3">
          <Button
            variant="ghost"
            className="justify-start bg-transparent text-gray-300 hover:bg-red-700/40 hover:text-white transition"
            onClick={() => router.push("/home/ticket")}
          >
            <Ticket className="w-4 h-4 mr-2" />
            Vé của tôi
          </Button>
  
     <Button
            variant="ghost"
            className="justify-start bg-transparent text-gray-300 hover:bg-red-700/40 hover:text-white transition"
            onClick={() => router.push("/home/cinema")}
          >
            <CalendarClock className="w-4 h-4 mr-2" />
            Lịch Chiếu
          </Button>
          <Button
            variant="ghost"
            className="justify-start bg-transparent text-gray-300 hover:bg-red-700/40 hover:text-white transition"
            onClick={() => router.push("/home/profile")}
          >
            <Settings className="w-4 h-4 mr-2" />
            Cài đặt tài khoản
          </Button>

          <Button
            variant="ghost"
            className="justify-start bg-transparent text-gray-300 hover:bg-red-700/40 hover:text-white transition"
            onClick={() => router.replace("/forgotPassword")}
          >
            <Key className="w-4 h-4 mr-2" />
            Quên mật khẩu?
          </Button>

          <Button
            variant="ghost"
            className="justify-start bg-transparent text-gray-300 hover:bg-red-700/40 hover:text-white transition"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Đăng xuất
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

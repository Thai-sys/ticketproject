"use client";

import {
  LayoutDashboard,
  Users,
  Film,
  Clock,
  Monitor,
  Sofa,
  Tag,
  MapPin,
  Popcorn,
  Mail,
  BarChart3,
  LogOut,
  Ticket,
  CalendarClock,
  Printer,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/actions/auth-action";
import { toast } from "sonner";

import ChatWidgetAdmin from "./_components/chat-widget-admin"; // import widget admin

const adminModules = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/user", icon: Users, label: "Quản Lý Người dùng" },
  { href: "/admin/movie", icon: Film, label: "Quản Lý Phim" },
  { href: "/admin/cinema", icon: MapPin, label: "Quản Lý Rạp" },
  { href: "/admin/room", icon: Monitor, label: "Quản Lý Phòng chiếu" },
  { href: "/admin/seat", icon: Sofa, label: "Quản Lý Ghế" },
  { href: "/admin/ticketprice", icon: Tag, label: "Quản Lý Giá ghế" },
  { href: "/admin/combo", icon: Popcorn, label: "Quản Lý Combo" },
  { href: "/admin/showtime", icon: CalendarClock, label: "Quản Lý Suất chiếu" },
  { href: "/admin/timeslot", icon: Clock, label: "Quản Lý Khung giờ" },
  { href: "/admin/ticket", icon: Ticket, label: "Quản Lý Đặt Vé" },
  { href: "/admin/review", icon: MessageCircle, label: "Quản Lý Đánh giá & Bình luận" },
  { href: "/admin/report", icon: BarChart3, label: "Báo cáo & Thống kê" },
  // { href: "/admin/support", icon: Mail, label: "Quản Lý Hỗ trợ" },
  //  { href: "/admin/coupon", icon: Ticket, label: "Quản Lý Coupon" },
  { href: "/admin/ticketprint", icon: Printer, label: "In vé" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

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

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-16 md:w-60 fixed h-full flex flex-col justify-between bg-gray-950 border-r border-gray-800 p-2">
        <div>
          {/* Header */}
          <div className="flex items-center justify-center md:justify-start h-14 border-b border-gray-800 mb-3 px-2">
            <LayoutDashboard className="w-6 h-6 text-500" />
            <span className="hidden md:block text-lg font-bold ml-2 tracking-tight">
              ADMIN
            </span>
          </div>

          {/* Menu */}
          <nav className="flex flex-col space-y-1">
            {adminModules.map(({ href, icon: Icon, label }) => {
              const isActive = href === "/admin" ? pathname === "/admin" : pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-all
                    ${isActive
                      ? "bg-red-700 text-white font-semibold shadow-md shadow-red-900/40"
                      : "text-gray-400 hover:bg-gray-800/70 hover:text-red-400"
                    }`}
                >
                  <Icon className="w-4 h-4 min-w-[16px]" />
                  <span className="hidden md:block truncate">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="border-t border-gray-800 pt-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm text-gray-400 hover:bg-gray-800/70 hover:text-red-400 transition-all"
          >
            <LogOut className="w-4 h-4 min-w-[16px]" />
            <span className="hidden md:block">Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 ml-16 md:ml-60 p-4 md:p-6 space-y-6 overflow-x-hidden">
        {children}
      </main>

      {/* Widget admin - cố định góc dưới phải */}
      <ChatWidgetAdmin />
    </div>
  );
}

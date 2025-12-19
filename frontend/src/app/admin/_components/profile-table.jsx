"use client";
import { Key, LogOut, UserCircle2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { logout } from "@/actions/auth-action";
import { toast } from "sonner";
import { useState } from "react";
import EditProfileForm from "./edit-profile-form";

export default function ProfileTable({ user , onRefresh }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Đăng xuất thành công!");
    router.push("/login");
  };

  return (
    <div className="bg-gray-900/90 border border-gray-700/40 p-8 rounded-2xl shadow-xl max-w-4xl mx-auto">
      <div className="flex items-center justify-between border-b border-gray-700 pb-4 mb-6">
        <div className="flex items-center gap-4">
          <UserCircle2 className="w-12 h-12 " />
          <div>
            <h2 className="text-2xl font-bold ">{user.fullName}</h2>
            <p className="text-gray-400 text-sm">{user.email}</p>
          </div>
        </div>

        {/* Nút chỉnh sửa */}
        <Button
          variant="outline"
          className="border-gray-600  hover:bg-gray-700/30 hover:text-white flex items-center gap-2"
          onClick={() => setIsEditing(true)}
        >
          <Edit className="w-4 h-4" />
          Chỉnh sửa
        </Button>
      </div>

      {isEditing ? (
        <EditProfileForm user={user} onClose={() => setIsEditing(false)} onRefresh={onRefresh} />
      ) : (
        <UserInfo user={user} handleLogout={handleLogout} router={router} />
      )}
    </div>
  );
}

// Sub-component hiển thị thông tin (tách ra cho gọn)
function UserInfo({ user, handleLogout, router }) {
  const formatDateTime = (dateString) =>
    new Date(dateString).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

  return (
    <>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-gray-300">
        <div>
          <dt className="font-medium  text-sm uppercase">Username</dt>
          <dd className="text-lg font-semibold">{user.username}</dd>
        </div>
        <div>
          <dt className="font-medium  text-sm uppercase">Số điện thoại</dt>
          <dd>{user.phone || "Chưa có"}</dd>
        </div>
        <div>
          <dt className="font-medium  text-sm uppercase">Vai trò</dt>
          <dd className=" font-bold">{user.role}</dd>
        </div>
        <div>
          <dt className="font-medium  text-sm uppercase">Trạng thái</dt>
          <dd className={user.isActive ? "text-green-400" : ""}>
            {user.isActive ? "Hoạt động" : "Bị khóa"}
          </dd>
        </div>
        <div className="col-span-2 border-t border-gray-700 pt-4 mt-2">
          <dt className="font-medium  text-sm uppercase">
            Ngày tạo / Cập nhật
          </dt>
          <dd className="text-gray-400 text-sm mt-1">
            {formatDateTime(user.createdAt)} | {formatDateTime(user.updatedAt)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-4 mt-8 pt-4 border-t border-gray-700">
        <Button
          onClick={() => router.push("/forgotPassword")}
          className="bg-gray-600 hover:bg-gray-700 text-white font-semibold flex items-center gap-2 px-6 py-2"
        >
          <Key className="w-4 h-4" />
          Đổi mật khẩu
        </Button>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="border-gray-600 0 hover:bg-gray-700/30 hover:text-white flex items-center gap-2 px-6 py-2"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </Button>
      </div>
    </>
  );
}

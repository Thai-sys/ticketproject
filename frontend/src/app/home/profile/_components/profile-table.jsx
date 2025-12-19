"use client";

import { User, Phone, Shield, Calendar, CreditCard, Wallet } from "lucide-react";
import AvatarUploader from "./avatar-uploader";   
import EditButton from "./edit-button";

export default function ProfileTable({ user, refreshUser }) {
  if (!user) return null;

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 transition-all duration-300 hover:shadow-2xl">

      {/* Header */}
      <div className="flex flex-col md:flex-row items-center gap-6 mb-6 border-b pb-6">

       
        <AvatarUploader
          avatar={user.avatar}
          refreshUser={refreshUser}
        />

        {/* User Info */}
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-semibold text-gray-800">{user.fullName}</h2>
          <p className="text-gray-500">{user.email}</p>
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 text-sm rounded-full">
            <Shield size={16} />
            <span>{user.role}</span>
          </div>
        </div>
      </div>

      {/* Info rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
        <InfoRow icon={<User size={18} />} label="Tên đăng nhập" value={user.username} />
        <InfoRow icon={<Phone size={18} />} label="Số điện thoại" value={user.phone || "Chưa cập nhật"} />
        <InfoRow icon={<Calendar size={18} />} label="Ngày tạo" value={new Date(user.createdAt).toLocaleString("vi-VN")} />
        <InfoRow
          icon={<Shield size={18} />}
          label="Trạng thái"
          value={
            user.isActive ? (
              <span className="text-green-600 font-medium">Hoạt động</span>
            ) : (
              <span className="text-red-600 font-medium">Đã khóa</span>
            )
          }
        />

        <InfoRow icon={<CreditCard size={18} />} label="Số tài khoản ngân hàng" value={user.bankAccount || "Chưa cập nhật"} />
        <InfoRow icon={<Wallet size={18} />} label="Tên ngân hàng" value={user.bankName || "Chưa cập nhật"} />
      </div>

      {/* Tổng chi tiêu */}
      <InfoRow
        label="Tổng chi tiêu năm nay"
        value={user.totalSpentThisYear?.toLocaleString("vi-VN") + " đ" || "0 đ"}
      />

      <EditButton user={user} onSuccess={refreshUser} />
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
      <div className="text-indigo-500">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-gray-800 font-medium">{value}</p>
      </div>
    </div>
  );
}

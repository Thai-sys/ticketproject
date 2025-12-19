"use client";

import { useState, useEffect } from "react";
import {
  X,
  CreditCard,
  Building,
  User,
  Mail,
  Smartphone,
  Camera,
  Save,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { editProfile } from "@/actions/user-action";

export default function EditProfileForm({ user, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    username: user.username || "",
    fullName: user.fullName || "",
    phone: user.phone || "",
    email: user.email || "",
    avatar: user.avatar || "",
    bankAccount: user.bankAccount || "",
    bankName: user.bankName || "",
  });

  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Kiểm tra xem có thay đổi so với dữ liệu ban đầu
  useEffect(() => {
    const changed =
      formData.username !== (user.username || "") ||
      formData.fullName !== (user.fullName || "") ||
      formData.email !== (user.email || "") || 
      formData.phone !== (user.phone || "") ||
      formData.avatar !== (user.avatar || "") ||
      formData.bankAccount !== (user.bankAccount || "") ||
      formData.bankName !== (user.bankName || "");
    setHasChanges(changed);
  }, [formData, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasChanges) return; // tránh gửi khi không thay đổi
    setLoading(true);

    try {
      const res = await editProfile(formData, "/profile");

      if (res?.ok) {
        toast.success("Cập nhật thông tin thành công!");
        onClose();
        onSuccess(); // reload user
      } else {
        toast.error(res?.message || "Cập nhật thất bại. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Đã xảy ra lỗi. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto animate-fadeIn">
        {/* Header */}
        <div className="sticky top-0 bg-white p-6 pb-4 border-b border-gray-100 flex justify-between items-center z-10">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <User className="w-5 h-5 mr-2 text-indigo-600" />
            Chỉnh sửa Hồ sơ
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 p-1 rounded-full hover:bg-gray-100 transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-md group">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-3xl font-bold">
                  {formData.fullName?.charAt(0).toUpperCase() || "A"}
                </div>
              )}
              <button
                type="button"
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-white text-sm"
                onClick={() =>
                  toast.info("Tính năng tải ảnh lên đang được phát triển!")
                }
              >
                <Camera size={20} className="mr-1" />
                Sửa
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500">Ảnh đại diện</p>
          </div>

          {/* Thông tin cá nhân */}
          <h3 className="text-base font-semibold text-gray-700 border-b pb-2">
            Thông tin cá nhân
          </h3>

          <FormField
            label="Tên đăng nhập"
            name="username"
            value={formData.username}
            onChange={handleChange}
            icon={<User size={18} />}
            placeholder="Nhập tên đăng nhập"
          />

          <FormField
            label="Họ và tên"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            icon={<User size={18} />}
            placeholder="Nhập họ và tên"
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            icon={<Mail size={18} />}
            placeholder="Nhập email"
            // disabled
          />

          <FormField
            label="Số điện thoại"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            icon={<Smartphone size={18} />}
            placeholder="Nhập số điện thoại"
          />

          {/* Thông tin thanh toán */}
          <h3 className="text-base font-semibold text-gray-700 border-b pb-2 mt-4">
            Thông tin thanh toán
          </h3>
          <FormField
            label="Số tài khoản ngân hàng"
            name="bankAccount"
            value={formData.bankAccount}
            onChange={handleChange}
            icon={<CreditCard size={18} />}
            placeholder="Nhập số tài khoản"
          />
          <FormField
            label="Tên ngân hàng"
            name="bankName"
            value={formData.bankName}
            onChange={handleChange}
            icon={<Building size={18} />}
            placeholder="Nhập tên ngân hàng"
          />

          {/* Nút hành động */}
          <div className="flex justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={loading || !hasChanges} // disable nếu chưa có thay đổi
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 shadow-md flex items-center justify-center disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="mr-2 animate-spin" />
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save size={20} className="mr-2" />
                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  icon,
  placeholder,
  disabled = false,
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder || label}
          disabled={disabled}
          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ${
            disabled
              ? "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-white border-gray-300 text-gray-800"
          } ${icon ? "pl-11" : "pl-4"}`}
        />
      </div>
    </div>
  );
}

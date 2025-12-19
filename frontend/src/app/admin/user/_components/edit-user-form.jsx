"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { toast } from "sonner";
import { editUser } from "@/actions/user-action";
import RoleDropdown from "./role-dropdown"; // 🆕 import

const schema = z.object({
  fullName: z.string().min(3, "Tên phải có ít nhất 3 ký tự"),
  username: z.string().min(3, "Tên đăng nhập phải có ít nhất 3 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  role: z.string().nonempty("Vui lòng chọn vai trò"),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
});


export default function EditUserForm({ user, onClose }) {
  const [loading, setLoading] = useState(false);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
  fullName: user.fullName || "",
  username: user.username || "",
  email: user.email || "",
  role: user.role || "",
  bankName: user.bankName || "",
  bankAccount: user.bankAccount || "",
},

  });

  const onSubmit = async (values) => {
    try {
      setLoading(true);
      const res = await editUser(user.id, values);
      if (res.ok) {
        toast.success("Cập nhật người dùng thành công!");
        onClose?.();
      } else {
        toast.error(res.message || "Cập nhật thất bại!");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi cập nhật!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700">
      <h3 className="text-lg font-semibold text-400 mb-4">Chỉnh sửa người dùng</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Họ và tên</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-gray-800 text-white border-gray-700" />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên đăng nhập</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-gray-800 text-white border-gray-700" />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-gray-800 text-white border-gray-700" />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
  control={form.control}
  name="bankName"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Ngân hàng</FormLabel>
      <FormControl>
        <Input
          {...field}
          placeholder="VD: Sacombank"
          className="bg-gray-800 text-white border-gray-700"
        />
      </FormControl>
    </FormItem>
  )}
/>

<FormField
  control={form.control}
  name="bankAccount"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Số tài khoản</FormLabel>
      <FormControl>
        <Input
          {...field}
          placeholder="Nhập số tài khoản"
          className="bg-gray-800 text-white border-gray-700"
        />
      </FormControl>
    </FormItem>
  )}
/>


          {/*  Thêm RoleDropdown */}
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vai trò</FormLabel>
                <FormControl>
                  <RoleDropdown value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-red-600 text-red-400 hover:bg-red-700/30"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold"
            >
              {loading ? "Đang cập nhật..." : "Cập nhật"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

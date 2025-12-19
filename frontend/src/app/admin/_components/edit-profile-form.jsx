"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";
import { editProfile } from "@/actions/user-action";
import { toast } from "sonner";
import { z } from "zod";
import EditButton from "./edit-button"; 

const schema = z.object({
  fullName: z.string().min(3, "Tên phải có ít nhất 3 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  phone: z.string().optional(),
});

export default function EditProfileForm({ user, onClose , onRefresh }) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
    },
  });

  const onSubmit = async (values) => {
    setLoading(true);
    const res = await editProfile(values, "/admin");
    setLoading(false);

    if (res.ok) {
      toast.success("Cập nhật thông tin thành công!");
        if (onRefresh) onRefresh();
      onClose();
    } else {
      toast.error(res.message || "Cập nhật thất bại!");
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5 bg-gray-800 p-6 rounded-xl border border-gray-700"
      >
        <h3 className="text-lg font-semibold text-400 mb-4">
          Cập nhật thông tin
        </h3>

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Họ và tên</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  className="bg-gray-900 text-white border-gray-700"
                />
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
                <Input
                  {...field}
                  className="bg-gray-900 text-white border-gray-700"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Số điện thoại</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  className="bg-gray-900 text-white border-gray-700"
                />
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

          {/* Dùng component riêng cho nút cập nhật */}
          <EditButton loading={loading} />
        </div>
      </form>
    </Form>
  );
}

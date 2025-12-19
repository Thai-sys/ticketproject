"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";
import { toast } from "sonner";
import { createCinema } from "@/actions/cinema-action";

export function CreateCinemaForm({ onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      name: "",
      address: "",
      phone: "",
    },
  });

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const res = await createCinema(values);

      if (!res.ok) {
        toast.error(res.message || "Tạo rạp thất bại!");
        return;
      }

      toast.success("Tạo rạp chiếu thành công!");
      onSaved?.();
    } catch (err) {
      toast.error("Có lỗi xảy ra khi tạo rạp!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700 max-w-3xl mx-auto">
      <h3 className="text-lg font-semibold text-white mb-4">
        Thêm rạp 
      </h3>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Tên rạp */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên rạp</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    placeholder="Nhập tên rạp chiếu..."
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Địa chỉ */}
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Địa chỉ</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    placeholder="Nhập địa chỉ rạp..."
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Số điện thoại */}
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số điện thoại</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    placeholder="Nhập số điện thoại liên hệ..."
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Buttons */}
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
              {loading ? "Đang tạo..." : "Tạo rạp"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { toast } from "sonner";
import { updateCinema } from "@/actions/cinema-action";

export default function EditCinemaForm({ cinema = {}, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

 
  const originalValues = useMemo(
    () => ({
      name: cinema.name || "",
      address: cinema.address || "",
      phone: cinema.phone || "",
    }),
    [cinema]
  );

  const form = useForm({
    defaultValues: originalValues,
  });

  // Theo dõi thay đổi
  const watchValues = form.watch();
  const isChanged =
    watchValues.name !== originalValues.name ||
    watchValues.address !== originalValues.address ||
    watchValues.phone !== originalValues.phone;

  const handleSubmit = async (values) => {
    if (!isChanged) {
      toast.info("Không có thay đổi nào để cập nhật!");
      return;
    }

    try {
      setLoading(true);
      const res = await updateCinema(cinema.cinemaId, values);

      if (!res.ok) {
        toast.error(res.message || "Cập nhật thất bại!");
        return;
      }

      toast.success("Cập nhật rạp chiếu thành công!");
      onSaved?.();
    } catch (err) {
      toast.error("Có lỗi khi cập nhật rạp chiếu!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700 max-w-3xl mx-auto">
      <h3 className="text-lg font-semibold text-white mb-4">
        Chỉnh sửa rạp chiếu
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
              disabled={loading || !isChanged}
              className={`font-semibold ${
                isChanged
                  ? "bg-gray-600 hover:bg-gray-700 text-white"
                  : "bg-gray-600 text-gray-300 cursor-not-allowed"
              }`}
            >
              {loading
                ? "Đang lưu..."
                : isChanged
                ? "Cập nhật"
                : "Không có thay đổi"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

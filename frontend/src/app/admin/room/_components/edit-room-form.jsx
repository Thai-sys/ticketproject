"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { updateRoom } from "@/actions/room-action";


export default function EditRoomForm({ room = {}, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      name: room.name || "",
      capacity: room.capacity || "",
      isActive: typeof room.isActive === "boolean" ? room.isActive : true,
    },
  });

  // ✅ Reset form khi mở phòng khác
  useEffect(() => {
    form.reset({
      name: room.name || "",
      capacity: room.capacity || "",
      isActive: typeof room.isActive === "boolean" ? room.isActive : true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.roomId]);

  const handleSubmit = async (values) => {
    if (!room.roomId) {
      toast.error("Không tìm thấy roomId để cập nhật.");
      return;
    }

    if (!values.name.trim()) {
      toast.error("Tên phòng không được để trống!");
      return;
    }

    if (!values.capacity || Number(values.capacity) <= 0) {
      toast.error("Số ghế phải lớn hơn 0!");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: values.name,
        capacity: Number(values.capacity),
        isActive: Boolean(values.isActive),
      };

      const res = await updateRoom(room.roomId, payload);
      if (!res.ok) {
        toast.error(res.message || "Cập nhật thất bại!");
        return;
      }

      toast.success("Cập nhật phòng chiếu thành công!");
      onSaved?.();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi khi cập nhật phòng!");
    } finally {
      setLoading(false);
      onClose?.();
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700 max-w-3xl mx-auto">
      <h3 className="text-lg font-semibold text-white mb-4">
        Chỉnh sửa phòng chiếu
      </h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Tên phòng */}
          <FormField
            control={form.control}
            name="name"
            rules={{ required: "Vui lòng nhập tên phòng" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên phòng</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    placeholder="VD: Phòng 1, Phòng VIP..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Số ghế */}
          <FormField
            control={form.control}
            name="capacity"
            rules={{
              required: "Vui lòng nhập số ghế",
              min: { value: 1, message: "Số ghế phải lớn hơn 0" },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số ghế</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    min={1}
                  />
                </FormControl>
                <FormMessage />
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
              className="bg-gray-600 text-white hover:bg-gray-700"
            >
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

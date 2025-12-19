"use client";

import { useEffect, useState } from "react";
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
import { createRoom } from "@/actions/room-action";
import { getCinemas } from "@/actions/cinema-action";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CreateRoomForm({ onClose, onSaved }) {
  const [loading, setLoading] = useState(false);
  const [cinemas, setCinemas] = useState([]);

  const form = useForm({
    defaultValues: {
      name: "",
      capacity: 0,
      cinemaId: "",
    },
  });

 
 useEffect(() => {
  const fetchAllCinemas = async () => {
    try {
      let all = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const res = await getCinemas({ page, search: "" });
        const data = res?.data || [];
        all = [...all, ...data];
        if (data.length < 10) {
          hasMore = false; // hết trang
        } else {
          page++;
        }
      }

      // loại trùng (nếu API trả trùng rạp)
      const unique = Array.from(new Map(all.map(c => [c.cinemaId, c])).values());
      setCinemas(unique);
    } catch (err) {
      console.error("Lỗi khi tải danh sách rạp:", err);
      setCinemas([]);
    }
  };

  fetchAllCinemas();
}, []);


  const handleSubmit = async (values) => {
    try {
      if (!values.cinemaId) {
        toast.error("Vui lòng chọn rạp chiếu!");
        return;
      }

      setLoading(true);

      //  Gọi API đúng định dạng
      const res = await createRoom(values.cinemaId, {
        name: values.name,
        capacity: Number(values.capacity),
      });

      if (!res.ok) {
        toast.error(res.message || "Tạo phòng thất bại!");
        return;
      }

      toast.success("Tạo phòng chiếu thành công!");
      onSaved?.();
    } catch {
      toast.error("Có lỗi xảy ra khi tạo phòng!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700 max-w-3xl mx-auto">
      <h3 className="text-lg font-semibold text-white mb-4">
        Thêm phòng chiếu mới
      </h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Tên phòng */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên phòng</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="bg-gray-800 text-white border-gray-700"
                    placeholder="Tên phòng"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {/* Số ghế */}
          <FormField
            control={form.control}
            name="capacity"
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
              </FormItem>
            )}
          />

          {/* Rạp chiếu */}
          <FormField
            control={form.control}
            name="cinemaId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rạp chiếu</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value?.toString() || ""}
                >
                  <SelectTrigger className="bg-gray-800 text-white border-gray-700">
                    <SelectValue placeholder="Chọn rạp..." />
                  </SelectTrigger>
                  <SelectContent>
                    {cinemas.length > 0 ? (
                      cinemas.map((c) => (
                        <SelectItem
                          key={c.cinemaId}
                          value={c.cinemaId.toString()}
                        >
                          {c.name}
                        </SelectItem>
                      ))
                    ) : (
                      <p className="px-3 py-2 text-gray-400 text-sm">
                        Không có rạp nào
                      </p>
                    )}
                  </SelectContent>
                </Select>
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
              {loading ? "Đang tạo..." : "Tạo phòng"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

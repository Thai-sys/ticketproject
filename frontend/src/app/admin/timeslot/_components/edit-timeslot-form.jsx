"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { updateTimeSlot } from "@/actions/timeslot-action";

//  Danh sách giờ phổ biến (mỗi 15 phút)
const TIME_OPTIONS = Array.from({ length: 24 * 4 }, (_, i) => {
  const h = Math.floor(i / 4)
    .toString()
    .padStart(2, "0");
  const m = [0, 15, 30, 45][i % 4].toString().padStart(2, "0");
  return `${h}:${m}`;
});

export default function EditTimeslotForm({ timeSlot, onClose, onUpdated }) {
  const [formData, setFormData] = useState({
    startTime: formatTimeForInput(timeSlot?.startTime),
    duration: timeSlot?.duration || "",
  });
  const [loading, setLoading] = useState(false);

  function formatTimeForInput(dateStr) {
    try {
      const date = new Date(dateStr);
      const hh = String(date.getHours()).padStart(2, "0");
      const mm = String(date.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    } catch {
      return "";
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.startTime || !formData.duration) {
      toast.warning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      setLoading(true);
      const res = await updateTimeSlot(timeSlot.timeSlotId, {
        startTime: formData.startTime,
        duration: Number(formData.duration),
      });

      if (res?.ok) {
        toast.success(res.message || "Đã cập nhật khung giờ");
        onUpdated?.();
      } else {
        toast.error(res?.message || "Cập nhật thất bại!");
      }
    } catch (error) {
      toast.error("Lỗi hệ thống khi cập nhật khung giờ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-xl font-bold mb-2 text-center text-white-500">
        Chỉnh sửa khung giờ
      </h2>

      {/* 🕒 Giờ bắt đầu */}
      <div>
        <label className="block text-sm mb-1">Giờ bắt đầu</label>
        <Select
          value={formData.startTime}
          onValueChange={(v) => setFormData({ ...formData, startTime: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn giờ bắt đầu" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {TIME_OPTIONS.map((time) => (
              <SelectItem key={time} value={time}>
                {time}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ⏱ Thời lượng */}
      <div>
        <label className="block text-sm mb-1">Thời lượng (phút)</label>
        <Input
          type="number"
          name="duration"
          value={formData.duration}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, duration: e.target.value }))
          }
          className="w-full"
        />
      </div>

      {/* 🔍 Hiển thị giờ kết thúc (tự tính) */}
      {formData.startTime && formData.duration && (
        <p className="text-sm text-gray-500">
          Kết thúc lúc:{" "}
          {(() => {
            const [h, m] = formData.startTime.split(":").map(Number);
            const end = new Date(1970, 0, 1, h, m + Number(formData.duration));
            return end.toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            });
          })()}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-3">
        <Button type="button" variant="secondary" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang lưu..." : "Cập nhật"}
        </Button>
      </div>
    </form>
  );
}

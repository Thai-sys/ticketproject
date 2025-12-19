"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { createTimeSlot } from "@/actions/timeslot-action";
import { toast } from "sonner";

//  Danh sách giờ phổ biến (15 phút/lần)
const TIME_OPTIONS = Array.from({ length: 24 * 4 }, (_, i) => {
  const h = Math.floor(i / 4)
    .toString()
    .padStart(2, "0");
  const m = [0, 15, 30, 45][i % 4].toString().padStart(2, "0");
  return `${h}:${m}`;
});

export default function AddTimeslotForm({ onClose, onSaved }) {
  const [formData, setFormData] = useState({ startTime: "", duration: "" });
  const [customTime, setCustomTime] = useState(""); // cho nhập giờ tùy chỉnh
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const startTime = useCustom ? customTime : formData.startTime;

    if (!startTime || !formData.duration) {
      toast.warning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        startTime,
        duration: Number(formData.duration),
      };

      const res = await createTimeSlot(payload);

      if (res?.ok) {
        toast.success(res.message || "Đã thêm khung giờ mới");
        onSaved?.();
      } else {
        toast.error(res?.message || "Thêm thất bại!");
      }
    } catch (error) {
      toast.error("Lỗi hệ thống khi thêm khung giờ!");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-xl font-bold mb-2 text-center text-white-500">
        Thêm khung giờ mới
      </h2>

      <div>
        <label className="block text-sm mb-1">Giờ bắt đầu</label>

        {!useCustom ? (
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
        ) : (
          <Input
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="w-full"
          />
        )}
      </div>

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
          min={1}
        />
      </div>

      {/* Hiển thị giờ kết thúc dự kiến */}
      {((useCustom && customTime) || formData.startTime) && formData.duration && (
        <p className="text-sm text-gray-500">
          Kết thúc lúc:{" "}
          {(() => {
            const timeStr = useCustom ? customTime : formData.startTime;
            const [h, m] = timeStr.split(":").map(Number);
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
          {loading ? "Đang lưu..." : "Thêm mới"}
        </Button>
      </div>
    </form>
  );
}

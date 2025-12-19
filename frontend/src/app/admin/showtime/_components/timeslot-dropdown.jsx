"use client";

import { useState, useEffect } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { getAvailableTimeSlots } from "@/actions/timeslot-action"; // import action

export function AvailableTimeSlotSelect({ movieId, roomId, showDate, value, onChange }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchSlots = async () => {
      if (!movieId || !roomId || !showDate) {
        setSlots([]);
        return;
      }

      setLoading(true);
      try {
        // Gọi action thay vì fetch trực tiếp
        const res = await getAvailableTimeSlots({ roomId, date: showDate });
        if (!cancelled) setSlots(res.data || []);
      } catch (err) {
        if (!cancelled) setSlots([]);
        console.error("Lỗi khi tải timeslot:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSlots();
    return () => { cancelled = true; };
  }, [movieId, roomId, showDate]);

  return (
    <Select
      value={value || undefined}
      onValueChange={(val) => onChange(val === "none" ? "" : val)}
      disabled={!movieId || !roomId || !showDate || slots.length === 0}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={loading ? "Đang tải..." : "Chọn timeslot"} />
      </SelectTrigger>
      <SelectContent>
        {slots.length === 0 && <SelectItem value="none">Không có timeslot</SelectItem>}
        {slots.map((slot) => (
          <SelectItem key={slot.timeSlotId} value={slot.timeSlotId.toString()}>
            {new Date(slot.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - {slot.duration} phút
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

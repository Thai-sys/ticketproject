"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getRooms } from "@/actions/room-action";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export function FilterRoomName() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);

  const cinemaName = searchParams.get("cinemaName") || "";
  const roomName = searchParams.get("roomName") || "";

  useEffect(() => {
    const fetchRooms = async () => {
      if (!cinemaName) {
        // ✅ Nếu chưa chọn rạp => reset danh sách phòng
        setRooms([]);
        return;
      }

      try {
        setLoading(true);
        const res = await getRooms({
          cinemaName,
          page: 1,
          search: "",
        });
        setRooms(res?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải danh sách phòng:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [cinemaName]);

  const handleChange = (val) => {
    const params = new URLSearchParams(searchParams);
    if (val && val !== "__all__") {
      params.set("roomName", val);
    } else {
      params.delete("roomName");
    }

    router.replace(`/admin/seat?${params.toString()}`);
  };

  const safeValue = roomName || "__all__";

  return (
    <Select
      value={safeValue}
      onValueChange={handleChange}
      disabled={!cinemaName}
    >
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue
          placeholder={
            loading
              ? "Đang tải..."
              : !cinemaName
              ? "Chọn rạp trước"
              : "Chọn phòng"
          }
        />
      </SelectTrigger>

      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
        <SelectItem value="__all__">Tất cả phòng</SelectItem>
        {rooms.map((room) => (
          <SelectItem key={room.roomId} value={room.name}>
            {room.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

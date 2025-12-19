"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSeatTypes } from "@/actions/seat-action";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function FilterSeatType() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [seatTypes, setSeatTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  const seatType = searchParams.get("seatType") || "";

  useEffect(() => {
    const fetchSeatTypes = async () => {
      try {
        setLoading(true);
        const res = await getSeatTypes();
        if (res?.data) setSeatTypes(res.data);
      } catch (err) {
        console.error("Lỗi khi tải danh sách loại ghế:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSeatTypes();
  }, []);

  const handleChange = (val) => {
    const params = new URLSearchParams(searchParams);
    if (val && val !== "__all__") {
      params.set("seatType", val);
    } else {
      params.delete("seatType");
    }

    params.set("page", "1");
    router.replace(`/admin/ticketprice?${params.toString()}`);
  };

  const safeValue = seatType || "__all__";

  return (
    <Select
      value={safeValue}
      onValueChange={handleChange}
      disabled={loading}
    >
      <SelectTrigger className="bg-gray-800 border-gray-600 text-white w-full sm:w-60">
        <SelectValue
          placeholder={loading ? "Đang tải..." : "Chọn loại ghế"}
        />
      </SelectTrigger>

      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
        <SelectItem value="__all__">Tất cả loại ghế</SelectItem>
        {seatTypes.map((type) => (
          <SelectItem key={type} value={type}>
            {type}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

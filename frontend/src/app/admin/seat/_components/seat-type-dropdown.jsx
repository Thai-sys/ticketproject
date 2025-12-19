"use client";

import { useEffect, useState } from "react";
import { getSeatTypes } from "@/actions/seat-action";

export function SeatTypeDropdown({ value, onChange }) {
  const [seatTypes, setSeatTypes] = useState([]);
  const [loading, setLoading] = useState(false);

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

  return (
    <div>
      <label className="block text-sm mb-1 text-gray-300">Loại ghế</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white"
        disabled={loading}
      >
        <option value="">
          {loading ? "Đang tải..." : "-- Chọn loại ghế --"}
        </option>
        {seatTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </div>
  );
}

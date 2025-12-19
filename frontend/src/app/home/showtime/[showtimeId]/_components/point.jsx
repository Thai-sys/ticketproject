"use client";

import { useState, useEffect } from "react";
import { getPoints } from "@/actions/auth-action";

export default function LoyaltyPointInput({ onChange }) {
  const [points, setPoints] = useState(0);
  
  // KHỞI TẠO usePoints VỚI GIÁ TRỊ SỐ XÁC ĐỊNH LÀ 0
  const [usePoints, setUsePoints] = useState(0);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const res = await getPoints();
        if (res.ok) {
          setPoints(res.data.points || 0);
        } else {
          setPoints(0);
        }
      } catch (err) {
        console.error("Lỗi khi lấy điểm:", err);
        setPoints(0);
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
  }, []);

  const handleChange = (e) => {
    // Đảm bảo giá trị val là số (nếu input trống thì là 0)
    let val = parseInt(e.target.value) || 0;
    if (val > points) val = points;
    if (val < 0) val = 0;
    setUsePoints(val);
    onChange?.(val);
  };

  if (loading) return <p>Đang tải điểm thành viên...</p>;

  return (
    <div className="bg-gray-100 p-2 rounded-md space-y-1">
      <p className="text-gray-700 font-semibold text-sm">
        Điểm thành viên: <span className="text-blue-600">{points}</span>
      </p>
      <input
        type="number"
        min={0}
        max={points}
        // value={usePoints} lúc này luôn là 0 hoặc số đã set
        value={usePoints}
        onChange={handleChange}
        placeholder="Nhập số điểm muốn sử dụng"
        className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <p className="text-gray-500 text-xs">
        Bạn có thể sử dụng tối đa {points} điểm.
      </p>
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { getCouponsByUser } from "@/actions/coupon-action";
import { toast } from "sonner";

const formatVND = (amount) => `${amount.toLocaleString("vi-VN")} đ`;

export default function UserCouponDropdown({ value, onChange, totalSeatPrice }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!totalSeatPrice) return;

    const fetchCoupons = async () => {
      setLoading(true);
      try {
        // Truyền totalSeatPrice để API lọc coupon hợp lệ
        const res = await getCouponsByUser({ totalSeatBill: totalSeatPrice }); 
        if (res.ok) setCoupons(res.data || []);
        else toast.error(res.message || "Không thể lấy coupon");
      } catch {
        toast.error("Lỗi khi lấy coupon");
      } finally {
        setLoading(false);
      }
    };

    fetchCoupons();
  }, [totalSeatPrice]);

  if (loading) return <p className="text-gray-500 text-xs italic">Đang tải coupon...</p>;
  if (coupons.length === 0) return <p className="text-gray-500 text-xs italic">Không có coupon nào</p>;

  return (
    <div className="w-full">
      <label className="block mb-1 text-gray-700 font-medium text-sm">Chọn coupon</label>
      <select
        value={value?.couponId || ""}
        onChange={(e) => {
          const selected = coupons.find(c => c.coupon.couponId === Number(e.target.value));
          if (selected) {
            // Trả về object gồm id (userCouponId), couponId, code, value, maxDiscount, type
            onChange?.({
              id: selected.id, // ID của UserCoupon (cần cho API booking)
              couponId: selected.coupon.couponId,
              code: selected.coupon.code,
              value: selected.coupon.value,
              maxDiscount: selected.coupon.maxDiscount || null,
              type: selected.coupon.discountType, // Rất quan trọng cho logic tính toán
            });
          } else onChange?.(null);
        }}
        className="w-full border border-gray-300 bg-white text-gray-800 text-sm p-2 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <option value="">-- Chọn coupon --</option>
        {coupons.map(({ coupon }) => {
          let label = "";
          if (coupon.discountType === "AMOUNT") {
            label = `Giảm ${formatVND(coupon.value)}. Hóa đơn tối thiểu ${formatVND(coupon.minPrice)}`;
          } else if (coupon.discountType === "PERCENT") {
            label = `Giảm ${coupon.value}%. Hóa đơn tối thiểu ${formatVND(coupon.minPrice)}, tối đa ${formatVND(coupon.maxDiscount)}`;
          }
          return (
            <option key={coupon.couponId} value={coupon.couponId} className="text-sm">
              {coupon.code} - {label}
            </option>
          );
        })}
      </select>
    </div>
  );
}
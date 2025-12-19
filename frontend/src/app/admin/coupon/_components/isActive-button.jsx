"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { toggleCouponActive } from "@/actions/coupon-action";

export default function IsActiveButton({ couponId, isActive }) {
  const handleToggle = async () => {
    try {
      const res = await toggleCouponActive(couponId);

      if (res.ok) {
        toast.success(
          isActive ? "Coupon đã bị vô hiệu hóa" : "Coupon đã được kích hoạt"
        );
      } else {
        toast.error(res.message || "Không thể cập nhật trạng thái coupon");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái coupon");
      console.error(err);
    }
  };

  return (
    <Button
      size="sm"
      variant={isActive ? "destructive" : "default"}
      onClick={handleToggle}
    >
      {isActive ? "Vô hiệu hóa" : "Kích hoạt"}
    </Button>
  );
}

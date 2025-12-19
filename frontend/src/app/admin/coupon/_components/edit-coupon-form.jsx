"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { toast } from "sonner";
import { updateCoupon } from "@/actions/coupon-action";
import DropdownUser from "./dropdown-user";

export default function EditCouponForm({ coupon, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      code: coupon.code || "",
      discountType: coupon.discountType || "PERCENT",
      value: coupon.value || 0,
      minPrice: coupon.minPrice || 0,
      maxDiscount: coupon.maxDiscount || 0,
      startDate: coupon.startDate?.slice(0, 10) || "",
      endDate: coupon.endDate?.slice(0, 10) || "",
    //   target: coupon.target || "all",

    },
  });

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        value: Number(values.value),
        minPrice: Number(values.minPrice),
        maxDiscount: Number(values.maxDiscount),
        isActive: values.isActive === true || values.isActive === "true",
      };

      const res = await updateCoupon(coupon.couponId, payload);

      if (!res.ok) {
        toast.error(res.message || "Cập nhật coupon thất bại!");
        setLoading(false);
        return;
      }

      toast.success("Cập nhật coupon thành công!");
      onSaved?.();
      onClose?.();
    } catch (err) {
      toast.error("Có lỗi xảy ra khi cập nhật coupon!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-4xl">
        <h3 className="text-lg font-semibold mb-4 text-white">Chỉnh sửa Coupon</h3>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">

            {/* Hàng 1: Code + Loại giảm */}
            <div className="flex gap-4">
              <FormItem className="flex-1">
                <FormLabel>Mã coupon</FormLabel>
                <FormControl>
                  <Input
                    {...form.register("code", {
                      required: "Mã coupon là bắt buộc",
                      minLength: { value: 3, message: "Mã coupon phải có tối thiểu 3 ký tự" },
                    })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Loại giảm giá</FormLabel>
                <FormControl>
                  <Select
                    value={form.getValues("discountType")}
                    onValueChange={(val) => form.setValue("discountType", val)}
                  >
                    <SelectTrigger className="bg-gray-800 text-white">
                      <SelectValue placeholder="Chọn loại" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENT">Phần trăm (%)</SelectItem>
                      <SelectItem value="AMOUNT">Số tiền</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            </div>

            {/* Hàng 2: Value + Min Price + Max Discount */}
            <div className="flex gap-4">
              <FormItem className="flex-1">
                <FormLabel>Giá trị giảm</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("value", { required: true, min: 1 })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Tổng hóa đơn tối thiểu</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("minPrice", { min: 0 })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Giảm tối đa</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("maxDiscount", { min: 0 })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>
            </div>

            {/* Hàng 3: Start Date + End Date + Target */}
            <div className="flex gap-4">
              <FormItem className="flex-1">
                <FormLabel>Ngày bắt đầu</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...form.register("startDate", { required: true })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Ngày kết thúc</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...form.register("endDate", { required: true })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
              </FormItem>
{/* 
              <FormItem className="flex-1">
                <FormLabel>Gửi tới</FormLabel>
                <FormControl>
                  <DropdownUser
                    value={form.getValues("target")}
                    onChange={(val) => form.setValue("target", val)}
                  />
                </FormControl>
              </FormItem> */}
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
              <Button variant="outline" onClick={onClose}>Hủy</Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Đang lưu..." : "Cập nhật coupon"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

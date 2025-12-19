"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { toast } from "sonner";
import { createCoupon } from "@/actions/coupon-action";
import DropdownUser from "./dropdown-user"; // dropdown chọn user/email/all

export default function CreateCouponForm({ onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    defaultValues: {
      code: "",
      discountType: "PERCENT",
      value: 0,
      minPrice: 0,
      maxDiscount: 0,
      startDate: "",
      endDate: "",
      target: "all",
    },
  });

  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        value: Number(values.value),
        minPrice: Number(values.minPrice),
        maxDiscount: Number(values.maxDiscount),
      };
      setLoading(true);
      const res = await createCoupon(payload);

      if (!res.ok) {
        toast.error(res.message || "Tạo coupon thất bại");
        return;
      }

      toast.success("Tạo coupon thành công!");
      onSaved?.();
      onClose?.();
    } catch (err) {
      toast.error("Có lỗi xảy ra khi tạo coupon!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-4xl">
        <h3 className="text-lg font-semibold mb-4">Tạo Coupon</h3>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">

            {/*  Code + Loại giảm */}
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
                    placeholder=""
                  />
                </FormControl>
                {form.formState.errors.code && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.code.message}</p>
                )}
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Loại giảm giá</FormLabel>
                <FormControl>
                  <Select
                    {...form.register("discountType", { required: "Loại giảm giá là bắt buộc" })}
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
                {form.formState.errors.discountType && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.discountType.message}</p>
                )}
              </FormItem>
            </div>

            {/* Value + Min Price + Max Discount */}
            <div className="flex gap-4">
              <FormItem className="flex-1">
                <FormLabel>Giá trị giảm</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("value", {
                      required: "Giá trị giảm là bắt buộc",
                      min: { value: 1, message: "Giá trị phải lớn hơn 0" },
                    })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
                {form.formState.errors.value && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.value.message}</p>
                )}
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Tổng hóa đơn tối thiểu</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("minPrice", { min: { value: 0, message: "Phải lớn hơn hoặc bằng 0" } })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
                {form.formState.errors.minPrice && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.minPrice.message}</p>
                )}
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Giảm tối đa (nếu %)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...form.register("maxDiscount", { min: { value: 0, message: "Phải lớn hơn hoặc bằng 0" } })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
                {form.formState.errors.maxDiscount && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.maxDiscount.message}</p>
                )}
              </FormItem>
            </div>

            {/* Start Date + End Date + Target */}
            <div className="flex gap-4">
              <FormItem className="flex-1">
                <FormLabel>Ngày bắt đầu</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...form.register("startDate", { required: "Ngày bắt đầu là bắt buộc" })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
                {form.formState.errors.startDate && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.startDate.message}</p>
                )}
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Ngày kết thúc</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...form.register("endDate", { required: "Ngày kết thúc là bắt buộc" })}
                    className="bg-gray-800 text-white"
                  />
                </FormControl>
                {form.formState.errors.endDate && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.endDate.message}</p>
                )}
              </FormItem>

              <FormItem className="flex-1">
                <FormLabel>Gửi tới</FormLabel>
                <FormControl>
                  <DropdownUser
                    value={form.getValues("target")}
                    onChange={(val) => form.setValue("target", val)}
                  />
                </FormControl>
              </FormItem>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
              <Button variant="outline" onClick={onClose}>Hủy</Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Đang tạo..." : "Tạo coupon"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

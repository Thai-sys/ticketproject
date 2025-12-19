"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {  Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { toast } from "sonner";
import { editReview } from "@/actions/review-action";

export default function EditReviewForm({ review = {}, onClose, onSaved }) {
  const [loading, setLoading] = useState(false);

  const originalValues = useMemo(
    () => ({
      rating: review.rating || 0,
      comment: review.comment || "",
    }),
    [review]
  );

  const form = useForm({ defaultValues: originalValues });
  const watchValues = form.watch();

  const isChanged =
    watchValues.rating !== originalValues.rating || watchValues.comment !== originalValues.comment;

  const handleSubmit = async (values) => {
    if (!isChanged) {
      toast.info("Không có thay đổi nào để cập nhật!");
      return;
    }

    try {
      setLoading(true);
      const res = await editReview(review.id, values);
      if (!res.ok) {
        toast.error(res.message || "Cập nhật thất bại!");
        return;
      }

      toast.success("Cập nhật review thành công!");
      onSaved?.();
    } catch (err) {
      toast.error("Có lỗi khi cập nhật review!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/90 p-6 rounded-xl border border-gray-700 max-w-3xl mx-auto">
      <h3 className="text-lg font-semibold text-white-500 mb-4">Chỉnh sửa </h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đánh giá (1–5)</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={1}
                    max={5}
                    className="bg-gray-800 text-white border-gray-700"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bình luận</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Nhập bình luận..."
                    className="bg-gray-800 text-white border-gray-700"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading || !isChanged}
              className={`font-semibold ${
                isChanged ? "bg-red-600 hover:bg-red-700 text-white" : "bg-gray-600 text-gray-300 cursor-not-allowed"
              }`}
            >
              {loading ? "Đang lưu..." : isChanged ? "Cập nhật" : "Không có thay đổi"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

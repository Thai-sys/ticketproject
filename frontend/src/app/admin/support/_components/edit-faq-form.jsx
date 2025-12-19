"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { editStaticFAQ } from "@/actions/chat-action";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function EditFAQForm({ faq, onClose }) {
  const [loading, setLoading] = useState(false);
  const form = useForm({ defaultValues: { question: faq.question, answer: faq.answer } });
  const router = useRouter();

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const res = await editStaticFAQ(faq.id, values.question, values.answer);
      // console.log(res);

      if (!res.ok) {
        toast.error(res.message || "Cập nhật FAQ thất bại!");
        return;
      }

      toast.success("Cập nhật FAQ thành công!");
      router.refresh(); // reload dữ liệu sau khi lưu
      onClose?.();
    } catch (err) {
      console.error("Lỗi khi cập nhật FAQ:", err);
      toast.error("Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      {/* Câu hỏi */}
      <div>
        <label className="block mb-1">Câu hỏi</label>
        <Input
          {...form.register("question")}
          className="bg-gray-800 text-white border-gray-700 w-full"
        />
      </div>

      {/* Trả lời */}
      <div>
        <label className="block mb-1">Trả lời</label>
        <textarea
          {...form.register("answer")}
          className="bg-gray-800 text-white border-gray-700 w-full p-2 rounded"
          rows={5}
        />
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang lưu..." : "Lưu FAQ"}
        </Button>
      </div>
    </form>
  );
}

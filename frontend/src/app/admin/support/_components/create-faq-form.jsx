"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; 
import { addStaticFAQ } from "@/actions/chat-action";
import { toast } from "sonner";

export function CreateFAQForm({ onClose, onSaved }) {
  const [loading, setLoading] = useState(false);
  const form = useForm({ defaultValues: { question: "", answer: "" } });

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      // console.log(values.question, values.answer); // có thể dùng để debug
      const res = await addStaticFAQ(values.question, values.answer);
      if (!res.ok) return toast.error(res.message || "Tạo FAQ thất bại!");
      toast.success("Tạo FAQ thành công!");
      onSaved?.();
    } catch (err) {
      toast.error("Có lỗi xảy ra khi tạo FAQ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      <div>
        <label className="block mb-1">Câu hỏi</label>
        <Input
          {...form.register("question")}
          className="bg-gray-800 text-white border-gray-700 w-full"
        />
      </div>
      <div>
        <label className="block mb-1">Trả lời</label>
        <textarea
          {...form.register("answer")}
          className="bg-gray-800 text-white border-gray-700 w-full p-2 rounded"
        />
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang tạo..." : "Tạo FAQ"}
        </Button>
      </div>
    </form>
  );
}

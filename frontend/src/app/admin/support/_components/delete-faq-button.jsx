"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteStaticFAQ } from "@/actions/chat-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export function DeleteFAQButton({ faqId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const res = await deleteStaticFAQ(faqId);
      if (res.ok) {
        toast.success("Xóa FAQ thành công!");
        onDeleted?.();
      } else {
        toast.error(res.message || "Xóa thất bại!");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi xóa FAQ!");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="red" onClick={() => setOpen(true)}>
        <Trash className="w-4 h-4 mr-1" /> Xóa
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] bg-gray-900/90 border border-gray-700 rounded-xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-white-500 font-semibold">
              Xác nhận xóa
            </DialogTitle>
          </DialogHeader>
          <p className="text-gray-300 mt-2">
            Bạn có chắc muốn xóa câu hỏi này? Hành động này không thể hoàn tác.
          </p>
          <DialogFooter className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="bg-red-600 hover:bg-red-700 text-white shadow-md"
            >
              {loading ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

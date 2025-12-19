"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteReview } from "@/actions/review-action";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export function DeleteReviewButton({ reviewId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const res = await deleteReview(reviewId);
      if (res.ok) {
        toast.success("Xóa review thành công!");
        onDeleted?.();
      } else {
        toast.error(res.message || "Xóa thất bại!");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi xóa!");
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
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn xóa review này? Hành động này không thể hoàn tác.</p>
          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

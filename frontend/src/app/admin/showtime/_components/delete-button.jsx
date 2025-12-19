"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteShowtime } from "@/actions/showtime-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export function DeleteShowtimeButton({ showtimeId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
  try {
    setLoading(true);
    const res = await deleteShowtime(showtimeId);
    // Giả sử res có dạng: { data, message, error }
    if (!res.ok) {
      toast.error(res.message || "Xóa thất bại!");
    } else {
      toast.success(res.message || "Thao tác thành công!");
      onDeleted?.();
    }
  } catch (err) {
    console.error(err);
    toast.error("Có lỗi khi xóa suất chiếu!");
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
            <DialogTitle>Xác nhận xóa suất chiếu</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn xóa suất chiếu này? Hành động không thể hoàn tác.</p>
          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

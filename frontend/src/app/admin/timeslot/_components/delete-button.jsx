"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteTimeSlot } from "@/actions/timeslot-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function DeleteTimeslotButton({ timeSlotId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await deleteTimeSlot(timeSlotId);
      if (res?.ok) {
        toast.success(res.message || "Đã xóa khung giờ thành công!");
        onDeleted?.();
      } else {
        toast.error(res?.message || "Không thể xóa khung giờ!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi hệ thống khi xóa khung giờ!");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      {/* Nút Xóa */}
      <Button size="sm" variant="red" onClick={() => setOpen(true)} className="flex items-center gap-1">
        <Trash className="w-4 h-4 mr-1" /> Xóa
      </Button>

      {/* Dialog xác nhận */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Xác nhận xoá khung giờ</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn xóa khung giờ này? Hành động này không thể hoàn tác.</p>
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

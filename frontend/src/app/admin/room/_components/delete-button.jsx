"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteRoom } from "@/actions/room-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export function DeleteRoomButton({ roomId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const res = await deleteRoom(roomId);
      if (res.ok) {
        toast.success("Xóa phòng chiếu thành công!");
        onDeleted?.();
      } else {
        toast.error(res.message || "Xóa thất bại!");
      }
    } catch {
      toast.error("Có lỗi khi xóa phòng!");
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
            <DialogTitle>Xác nhận khóa phòng</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn vô hiệu hóa phòng chiếu này?</p>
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

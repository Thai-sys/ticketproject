"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { deleteSeatPrice } from "@/actions/seat-action"; // import đúng action

export default function DeleteButton({ id, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setLoading(true);
      
      const res = await deleteSeatPrice(id);
      if (res?.ok || res?.success) {
        toast.success("Xóa giá vé thành công!");
        onDeleted?.();
      } else {
        toast.error(res?.message || "Xóa giá vé thất bại!");
      }
    } catch {
      toast.error("Có lỗi xảy ra khi xóa giá vé!");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      {/* Nút chính */}
      <Button size="sm" variant="red" onClick={() => setOpen(true)}>
        <Trash className="w-4 h-4 mr-1" /> Xóa
      </Button>

      {/* Dialog xác nhận */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa giá vé</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn xóa giá vé này? Hành động không thể hoàn tác.</p>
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

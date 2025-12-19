"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react";
import { toast } from "sonner";
import { deleteCombo } from "@/actions/combo-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export function DeleteComboButton({ comboId, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await deleteCombo(comboId);
      if (res.ok) {
        toast.success(res?.message || "Đã xóa combo thành công!");
        onDeleted?.();
      } else {
        toast.error(res?.message || "Xóa combo thất bại!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi hệ thống khi xóa combo!");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      {/* Nút Xóa */}
      <Button
        size="sm"
        variant="red"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 "
        disabled={loading}
      >
        <Trash className="w-4 h-4 mr-1" /> Xóa
      </Button>

      {/* Dialog xác nhận */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa combo</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc chắn muốn xóa combo này? Hành động này không thể hoàn tác.</p>
          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Hủy
            </Button>
            <Button variant="destructive"  onClick={handleDelete} disabled={loading}>
              {loading ? "Đang xóa..." : "Xác nhận"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

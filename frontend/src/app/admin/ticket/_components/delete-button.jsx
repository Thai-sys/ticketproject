"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cancelTicket } from "@/actions/ticket-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function CancelTicketButton({ bookingId, onCanceled, children }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!bookingId) {
    console.error("CancelTicketButton: Missing bookingId prop");
  }

  const handleCancel = async () => {
    if (!bookingId) return;
    setLoading(true);
    try {
      const res = await cancelTicket({ bookingId });
      if (res.ok) {
        toast.success("Hủy vé thành công!");
        onCanceled?.();
      } else {
        toast.error(res.message || "Hủy vé thất bại!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi hủy vé!");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      <div onClick={() => setOpen(true)}>{children}</div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Xác nhận hủy vé</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc muốn hủy vé này? Hành động này không thể hoàn tác.</p>
          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={loading}>
              {loading ? "Đang hủy..." : "Xác nhận"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

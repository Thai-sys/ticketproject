"use client";

import { useState } from "react";
// Thay đổi icon từ XCircle/Trash2 sang các icon nhẹ nhàng hơn như X hoặc MessageSquare
import { Trash2, MessageSquare, X } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"; 
import { toast } from "sonner";
import { requestCancelTicket } from "@/actions/ticket-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function RequestCancelTicket({ bookingId, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");

  const handleRequest = async () => {
    if (!reason.trim() || reason.trim().length < 1) { 
      toast.error("Vui lòng nhập lý do yêu cầu hủy vé .");
      return;
    }

    setLoading(true);
    try {
      const res = await requestCancelTicket({ id: bookingId, userReason: reason });
      if (res?.ok) {
        toast.success(" Yêu cầu hủy vé đã được gửi thành công. Vui lòng chờ xác nhận.");
        onSuccess?.();
        setOpen(false);
        setReason("");
      } else {
        toast.error(` ${res?.message || "Có lỗi xảy ra trong quá trình gửi yêu cầu."}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(" Lỗi hệ thống: Không thể kết nối để gửi yêu cầu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    
      <Button 
        size="sm" 
        variant="outline" 
        onClick={() => setOpen(true)}
        className="flex bg-white-400 items-center gap-2 border-red-500 text-red-500 hover:bg-red-50 hover:text-black-50" // Giữ viền đỏ và chữ đỏ nhạt
      >
        {/* <Trash2 className="w-4 h-4" />  */}
        Yêu cầu hủy vé
      </Button>

      {/*  Yêu cầu hủy vé */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
     
            <DialogTitle className="text-xl font-bold text-white-800 flex items-center gap-2">
              {/* <MessageSquare className="w-5 h-5 text-blue-500" />  */}
              Gửi Yêu cầu Hủy Vé
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-white-400">
 Lưu ý: Việc hủy vé sẽ được hệ thống xử lý và cần thời gian phê duyệt (từ 1 - 3 ngày). 
 Yêu cầu nên được gửi trước khi suất chiếu diễn ra tối thiểu là 1 ngày.
              </DialogDescription>
          </DialogHeader>

          {/* lý do */}
          <div className="grid gap-4 py-4">
            <p className="text-sm font-medium text-white-400">
              Vui lòng cung cấp **lý do chi tiết** bạn muốn hủy vé này:
            </p>
            <Textarea 
              id="reason"
              rows={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Tôi có việc bận,..."
              className="resize-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400" // Đổi focus border sang màu xanh lam
              disabled={loading}
            />
          </div>

          <DialogFooter className="flex justify-between sm:justify-end gap-2 mt-2">
             {/* Hủy bỏ
            <Button 
              variant="outline" 
              onClick={() => setOpen(false)} 
              disabled={loading}
            >
              Đóng/Hủy bỏ
            </Button> */}
            
            {/*Gửi yêu cầu*/}
            <Button 
              variant="destructive" 
              onClick={handleRequest} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang gửi...
                </>
              ) : (
                "Gửi Yêu cầu Hủy"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; 
import { X, CheckCircle, XCircle } from "lucide-react";
import { handleCancelRequest } from "@/actions/ticket-action";

export default function RefunedUser({ request, onClose, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [adminNote, setAdminNote] = useState("");

  if (!request) return null;

  const handleAction = async (status) => {
    if (status === "REJECTED" && !adminNote.trim()) {
      toast.error("Vui lòng nhập lý do từ chối!");
      return;
    }

    setLoading(true);

    try {
      const res = await handleCancelRequest({
        id: request.id,
        status,
        adminNote: status === "REJECTED" ? adminNote : undefined,
      });

      
      if (res?.ok) {
        toast.success(res.message || "Cập nhật thành công!");
        onUpdated();
        onClose();
      } else {
        toast.error(res?.message || "Không thể cập nhật yêu cầu!");
      }

    } catch (err) {
      console.error("Lỗi khi xử lý yêu cầu:", err);
      toast.error("Có lỗi xảy ra khi xử lý yêu cầu!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-xl relative">

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white">Xử lý yêu cầu hủy vé</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-6 h-6" />
          </Button>
        </div>

        <div className="mb-4">
          <label className="block text-gray-300 font-semibold mb-1">
            Lý do từ chối
          </label>
          <textarea
            className="w-full bg-gray-800 border border-gray-600 rounded-md p-2 text-gray-200"
            rows={3}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Chỉ nhập khi từ chối"
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="destructive"
            onClick={() => handleAction("REJECTED")}
            disabled={loading}
          >
            <XCircle className="w-4 h-4" /> Từ chối
          </Button>

          <Button
            variant="default"
            onClick={() => handleAction("APPROVED")}
            disabled={loading}
          >
            <CheckCircle className="w-4 h-4" /> Duyệt
          </Button>
        </div>
      </div>
    </div>
  );
}

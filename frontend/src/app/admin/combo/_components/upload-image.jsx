"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageUp } from "lucide-react";
import { uploadCombo } from "@/actions/combo-action";
import { toast } from "sonner";

export default function UploadImage({ comboId, imageUrl, onUploaded }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleSelect = () => inputRef.current?.click();

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);

    try {
      const res = await uploadCombo(comboId, file);

      // ❌ Lỗi
      if (!res?.ok) {
        toast.error(res?.message || "Upload ảnh thất bại!");
      } else {
        // ✅ Thành công
        toast.success(res?.message || "Upload ảnh thành công!");
        onUploaded?.();
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi hệ thống khi upload ảnh!");
    }

    // Reset input để không bị kẹt
    e.target.value = "";

    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-700 flex items-center justify-center">
        {imageUrl ? (
          <img
            src={`http://localhost:5000/uploads/combo/${imageUrl}`}
            alt="combo"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs text-gray-400">Chưa có ảnh</span>
        )}
      </div>

      <input
        type="file"
        ref={inputRef}
        accept="image/*"
        className="hidden"
        onChange={handleUpload}
      />

      <Button
        size="sm"
        variant="blue"
        onClick={handleSelect}
        disabled={loading}
        className="flex items-center gap-1"
      >
        <ImageUp className="w-4 h-4" />
        {loading ? "Đang tải..." : "Upload"}
      </Button>
    </div>
  );
}

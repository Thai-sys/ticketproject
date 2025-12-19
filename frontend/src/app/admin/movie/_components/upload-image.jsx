"use client";
import { useRef, useState } from "react";
import { uploadPoster } from "@/actions/movie-action";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ImageUp } from "lucide-react";

export default function UploadImage({ movieId, onUploaded }) {
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh hợp lệ!");
      return;
    }
    handleUpload(file);
  };

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("poster", file);

    try {
      setLoading(true);
      const res = await uploadPoster(movieId, formData);
      if (res.ok) {
        toast.success("Upload ảnh thành công!");
        onUploaded?.();
      } else {
        toast.error(res.message || "Upload thất bại!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi khi upload ảnh!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button
        size="sm"
        variant="blue"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="flex items-center gap-1"
      >
        <ImageUp className="w-4 h-4" />
        <span className="hidden sm:inline">{loading ? "..." : "Ảnh"}</span>
      </Button>
    </>
  );
}

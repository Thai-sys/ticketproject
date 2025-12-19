"use client";
import { Button } from "@/components/ui/button";
import { Edit3 } from "lucide-react";


export default function EditButton({ onClick, loading }) {
  return (
    <Button
      type="submit"
      disabled={loading}
      onClick={onClick}
      className={`bg-gray-600 hover:bg-gray-700 text-white font-semibold flex items-center gap-2 px-6 py-2 shadow-lg ${
        loading ? "opacity-70 cursor-not-allowed" : ""
      }`}
    >
      <Edit3 className="w-4 h-4" />
      {loading ? "Đang lưu..." : "Cập nhật"}
    </Button>
  );
}

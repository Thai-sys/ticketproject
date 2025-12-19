"use client";

import { Button } from "@/components/ui/button";
import { Trash } from "lucide-react"; 
import { toast } from "sonner";
import { deleteReview } from "@/actions/review-action";

export function DeleteReviewButton({ reviewId, onDeleted }) {
  const handleDelete = async () => {
    // Thay confirm() bằng toast
    const id = toast(
      "Bạn có chắc muốn xóa review này?",
      {
        action: {
          label: "Xóa",
          onClick: async () => {
            try {
              const res = await deleteReview(reviewId);
              if (res.ok) {
                toast.success("Xóa review thành công");
                onDeleted?.();
              } else {
                toast.error(res.message || "Xóa review thất bại");
              }
            } catch (err) {
              console.error(err);
              toast.error("Có lỗi khi xóa review");
            }
          },
        },
      }
    );
  };

  return (
    <Button
      size="icon" 
      variant="ghost" 
      onClick={handleDelete}
      title="Xóa review"
    >
      <Trash className="w-4 h-4 text-red-500" />
    </Button>
  );
}

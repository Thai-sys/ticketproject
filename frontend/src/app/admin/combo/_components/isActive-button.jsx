"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleComboActive } from "@/actions/combo-action";
import { LockOpen } from "lucide-react";
import { toast } from "sonner";

export default function IsActiveButton({ comboId }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleComboActive(comboId);

      if (!res?.ok) {
        toast.error(res?.message || "Không thể mở khóa combo");
        return;
      }

      toast.success("Đã kích hoạt lại combo");
    });
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={isPending}
      onClick={handleToggle}
      className="
        bg-red-500/20 text-red-400 
        border border-red-500/30 
        hover:bg-red-500/30
        whitespace-nowrap
      "
    >
      <LockOpen className="w-4 h-4 mr-1" />
      Kích hoạt
    </Button>
  );
}

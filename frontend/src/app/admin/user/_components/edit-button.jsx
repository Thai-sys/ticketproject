"use client";

import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

export default function EditButton({ onClick }) {
  return (
    <Button
      onClick={onClick}
      size="sm"
      variant="yellow"
      className="flex items-center gap-1"
    >
      <Edit className="w-4 h-4" />
      Sửa
    </Button>
  );
}

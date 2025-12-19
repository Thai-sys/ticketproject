"use client";

import { useEffect, useState } from "react";
import { getRoles } from "@/actions/user-action";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export default function RoleDropdown({ value, onChange }) {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoles = async () => {
      const res = await getRoles();
      if (res.ok && res.data) {
        setRoles(res.data);
      }
      setLoading(false);
    };
    fetchRoles();
  }, []);

  if (loading)
    return (
      <div className="flex items-center gap-2 text-gray-400">
        <Loader2 className="animate-spin w-4 h-4" /> Đang tải vai trò...
      </div>
    );

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="bg-gray-800 text-white border-gray-700">
        <SelectValue placeholder="Chọn vai trò" />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-700">
        {roles.map((r) => (
          <SelectItem key={r} value={r}>
            {r}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

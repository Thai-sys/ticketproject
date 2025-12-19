"use client";

import { useState, useEffect } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { getUsers } from "@/actions/user-action";

export default function DropdownUser({ value, onChange }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await getUsers({ page: 1, isActive: true }); // chỉ lấy user active
        setUsers(res.data || []);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="bg-gray-800 text-white w-full sm:w-60">
        <SelectValue placeholder={loading ? "Đang tải..." : "Chọn người dùng"} />
      </SelectTrigger>
      <SelectContent className="bg-gray-800 text-white border-gray-600 max-h-60 overflow-y-auto">
        <SelectItem value="all">Tất cả người dùng</SelectItem>
        {users.map((user) => (
          <SelectItem key={`${user.userId}-${user.email}`} value={user.email}>
  {user.email}
</SelectItem>

        ))}
      </SelectContent>
    </Select>
  );
}

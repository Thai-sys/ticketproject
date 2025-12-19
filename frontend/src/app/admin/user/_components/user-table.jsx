"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { UserCircle } from "lucide-react";
import { SearchBar } from "@/components/search-bar";
import { NavPagination } from "@/components/nav-pagination";
import { useSearchParams } from "next/navigation";
import FilterStatus from "./filter-status";
import EditButton from "./edit-button";
import EditUserForm from "./edit-user-form";
import ActiveToggleButton from "./active-button";

export default function UserTable({ users = [], totalPage = 0 }) {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const [editingUser, setEditingUser] = useState(null);

  const formatRoleBadge = (role) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-600 hover:bg-red-700 text-white shadow-md";
      case "MODERATOR":
        return "bg-blue-600 hover:bg-blue-700 text-white shadow-md";
      default:
        return "bg-gray-600 hover:bg-gray-700 text-gray-100";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl ">
        <SearchBar
          placeholder="Tìm theo username, email..."
          isPagination
          pageCursor="1"
          className="w-full sm:w-[350px]"
        />
        <FilterStatus />
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-2xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/80 text-gray-300 uppercase text-xs sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">UserName</th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">Email</th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">SĐT</th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">Vai trò</th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">Trạng thái</th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">Ngày tạo</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px] tracking-wider"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-700/50 transition duration-200">
                  <td className="px-6 py-4 flex items-center gap-3 font-medium text-white">
                    {user.avatar ? (
                      <img 
                        src={`http://localhost:5000/uploads/Avatar/${user.avatar}`} 
                        alt={user.fullName} 
                        className="w-8 h-8 rounded-full border-2 border-green-500/50 object-cover" 
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <UserCircle className="w-8 h-8 text-gray-500" />
                    )}
                    <span>{user.username}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{user.email}</td>
                  <td className="px-6 py-4 text-gray-400">{user.phone || "—"}</td>
                  <td className="px-6 py-4">
                    <Badge className={formatRoleBadge(user.role)}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-medium px-2 py-1 rounded-full text-xs ${user.isActive ? "bg-green-600/20 text-green-400" : "bg-red-600/20 text-red-400"}`}>
                      {user.isActive ? "Hoạt động" : "Bị khóa"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-6 py-4 flex justify-center gap-2 whitespace-nowrap">
                    <EditButton onClick={() => setEditingUser(user)} />
                    <ActiveToggleButton userId={user.id} isActive={user.isActive} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center text-gray-500 py-10 italic">
                  Không có người dùng nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination totalPage={totalPage} />
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg shadow-3xl transform transition-all duration-300 scale-100 opacity-100">
            <EditUserForm user={editingUser} onClose={() => setEditingUser(null)} />
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import { DeleteComboButton } from "./delete-button";
import { CreateComboForm } from "./create-combo-form";
import EditComboForm from "./edit-combo-form"; 
import UploadImage from "./upload-image";
import FilterStatusCombo from "./filter-status";
import IsActiveButton from "./isActive-button";

// Giới hạn chữ dài hiển thị
const truncateText = (text, maxLength = 30) => {
  if (!text) return "—";
  // giới hạn 30 
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text; 
};

export default function ComboTable({ combos = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const page = Number(searchParams.get("page")) || 1;

  const [creatingCombo, setCreatingCombo] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null); 

  const handleRefresh = () => {

    router.replace(`/admin/combo?page=${page}&query=${encodeURIComponent(query)}`);
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl">
  <SearchBar
    placeholder="Tìm theo tên combo..."
    isPagination
    pageCursor="1"
    className="w-full sm:w-[350px]"
  />

  <div className="flex items-center gap-2">
    <FilterStatusCombo />

    <Button
      variant="green"
      onClick={() => setCreatingCombo(true)}
      className="flex items-center gap-1 whitespace-nowrap"
    >
      <Plus className="w-4 h-4" /> Thêm combo
    </Button>
  </div>
</div>


      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
            <th className="px-6 py-3 text-center font-semibold min-w-[120px]">Ảnh</th>

              <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Tên combo</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[300px]">Mô tả</th>
              <th className="px-6 py-3 text-center font-semibold min-w-[150px]">Giá (VNĐ)</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px]"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {combos.length > 0 ? (
              combos.map((combo) => (
                <tr 
                  key={combo.comboId} 
                  className="hover:bg-gray-700/50 transition duration-200"
                >
                <td className="px-6 py-3 text-center">
  <UploadImage
    comboId={combo.comboId}
    imageUrl={combo.image}
    onUploaded={handleRefresh}
  />
</td>

                  <td className="px-6 py-3 font-medium text-white">{truncateText(combo.name, 25)}</td>
                  <td className="px-6 py-3 text-gray-400 font-light">{truncateText(combo.description, 40)}</td>
                  <td className="px-6 py-3 text-center font-semibold text-green-400">
                    {combo.price?.toLocaleString("vi-VN") || 0}
                  </td>
                 <td className="px-6 py-3 align-middle">
  <div className="flex justify-center items-center gap-2">
    <Button
      size="sm"
      variant="yellow"
      onClick={() => setEditingCombo(combo)}
    >
      <Edit className="w-4 h-4 mr-1" /> Sửa
    </Button>

    {combo.isActive ? (
      <DeleteComboButton
        comboId={combo.comboId}
        onDeleted={handleRefresh}
      />
    ) : (
      <IsActiveButton comboId={combo.comboId} />
    )}
  </div>
</td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-gray-500 py-10 italic">
                  Không có combo nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("page", newPage);
              router.replace(`/admin/combo?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/* Modal tạo combo */}
      {creatingCombo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-3xl">
            <CreateComboForm
              onClose={() => setCreatingCombo(false)}
              onSaved={() => {
                setCreatingCombo(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {/* Modal chỉnh sửa combo */}
      {editingCombo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-3xl">
            <EditComboForm
              combo={editingCombo}
              onClose={() => setEditingCombo(null)}
              onSaved={() => {
                setEditingCombo(null);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
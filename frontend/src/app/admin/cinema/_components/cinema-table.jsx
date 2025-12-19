"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

import { Edit, Plus, MapPin, Phone, Building } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import EditCinemaForm from "./edit-cinema-form";
import { CreateCinemaForm } from "./create-cinema-form";
import { DeleteCinemaButton } from "./delete-button";
import FilterStatus from "@/app/admin/_components/filter-status";
import IsActiveButton from "./isActive-button";

export default function CinemaTable({ cinemas = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const page = Number(searchParams.get("page")) || 1;

  const [editingCinema, setEditingCinema] = useState(null);
  const [creatingCinema, setCreatingCinema] = useState(false);

  // Rút gọn text
  const truncateText = (text, maxLength = 35) =>
    !text ? "—" : text.length > maxLength ? text.slice(0, maxLength) + "..." : text;

  const handleRefresh = () => {
    // Sử dụng URLSearchParams để đảm bảo bảo toàn các filter khác (ví dụ: isActive)
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page); 
 
    router.replace(`/admin/cinema?${params.toString()}`);
  };


  return (
    <div className="space-y-6">
      
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl ">
        
        {/* Search */}
        <SearchBar
          placeholder="Tìm theo tên rạp, địa chỉ..."
          isPagination
          className="w-full sm:w-[300px]"
          // Dùng props của SearchBar để cập nhật URL
        />

        {/* Filter & Add Button */}
        <div className="flex items-center gap-3">
          <FilterStatus />
          <Button
            variant="green"
            onClick={() => setCreatingCinema(true)}
            className="flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Thêm rạp
          </Button>
        </div>
      </div>

      {/* Table - Redesign */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full table-auto divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[250px]">Tên rạp & Liên hệ</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[300px]">Địa chỉ</th>
              <th className="px-6 py-3 text-center font-semibold min-w-[120px]">Trạng thái</th>
              <th className="px-6 py-3 text-center font-semibold w-[200px]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700 text-gray-200">
            {cinemas.length > 0 ? (
              cinemas.map((cinema) => (
                <tr key={cinema.cinemaId} className="hover:bg-gray-700/50 transition duration-200">
                  
                  {/* Cột Tên rạp & Liên hệ */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col space-y-1">
                      {/* Tên rạp */}
                      <p className="font-bold text-base text-white flex items-center gap-2">
                         <Building className="w-4 h-4 text-indigo-400" />
                        {truncateText(cinema.name, 30)}
                      </p>
                      {/* Số điện thoại */}
                      <p className="text-sm text-gray-400 flex items-center gap-2 ml-6">
                        <Phone className="w-3.5 h-3.5 text-orange-400" />
                        {cinema.phone || "—"}
                      </p>
                    </div>
                  </td>

                  {/* Cột Địa chỉ */}
                  <td className="px-6 py-4">
                     <p className="text-sm text-gray-300 flex items-start gap-2">
                        <MapPin className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                        {truncateText(cinema.address, 50)}
                    </p>
                  </td>

                  {/* Cột Trạng thái */}
                  <td className="px-6 py-4 text-center">
  <span
    className={`text-sm font-medium ${
      cinema.isActive
        ? "text-green-400"
        : "text-red-400"
    }`}
  >
    {cinema.isActive ? "Hoạt động" : "Ngưng hoạt động"}
  </span>
</td>

                  {/* Cột Hành động */}
                  <td className="px-6 py-4">
  <div className="flex flex-row gap-2 items-center">
    <Button
      size="sm"
      variant="yellow"
      onClick={() => setEditingCinema(cinema)}
      className="w-full justify-center"
    >
      <Edit className="w-4 h-4 mr-1" /> Sửa
    </Button>

    {/* Nút Ngưng hoạt động / Vô hiệu hóa luôn hiển thị */}
   {/* {cinema.isActive ? ( <IsActiveButton cinemaId={cinema.cinemaId} isActive={cinema.isActive} onUpdated={handleRefresh} className="w-full justify-center" /> ) : ( <DeleteCinemaButton cinemaId={cinema.cinemaId} onDeleted={handleRefresh} /> )} */}
    <IsActiveButton
      cinemaId={cinema.cinemaId}
      isActive={cinema.isActive}
      onUpdated={handleRefresh}
      className="w-full justify-center"
    />
  </div>
</td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-gray-500 py-10 italic">
                  Không có rạp nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination  */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) =>
              router.replace(`/admin/cinema?page=${newPage}&query=${encodeURIComponent(query)}`)
            }
          />
        </div>
      )}

      {/* Modal Edit  */}
      {editingCinema && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <EditCinemaForm
              cinema={editingCinema}
              onClose={() => setEditingCinema(null)}
              onSaved={() => {
                setEditingCinema(null);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {/* Modal Create  */}
      {creatingCinema && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl w-full max-w-4xl">
            <CreateCinemaForm
              onClose={() => setCreatingCinema(false)}
              onSaved={() => {
                setCreatingCinema(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
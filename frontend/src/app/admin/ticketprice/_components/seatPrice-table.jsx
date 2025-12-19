"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SeatPriceForm from "./add-seatType-form";
import { NavPagination } from "@/components/nav-pagination";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import DeleteButton from "./delete-button";


import SeatTypeDropdown from "./filter-seatType";

export default function SeatPriceTable({ data, totalPage, seatTypes = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page);
    router.push(`?${params.toString()}`);
  };

  const handleAdd = () => {
    setEditing(null);
    setOpen(true);
  };

  const handleEdit = (row) => {
    setEditing(row);
    setOpen(true);
  };

  const handleSuccess = () => {
    setOpen(false);
    // In a Next.js environment, router.refresh() is typically used to re-fetch data on the server
    // or trigger client-side data fetching for the current route.
    router.refresh(); 
  };

  // Enhance the Add button with proper styling for dark mode and usability
  const AddButton = () => (
    <Button
      onClick={handleAdd}
      variant="green"
      className="flex items-center gap-1 whitespace-nowrap"
    >
      + Thêm giá vé
    </Button>
  );

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl ">
        
        {/*  Filter Seat Type */}
        <div className="flex items-center gap-3">
            <SeatTypeDropdown seatTypes={seatTypes} />
        </div>

        {/*  Add Button */}
        <div className="flex items-center gap-3">
            <AddButton />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/70 text-gray-300 uppercase text-xs">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[150px]">Loại ghế</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Ngày trong tuần</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[150px]">Giá (VND)</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px]"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {data && data.length > 0 ? (
              data.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-700/50 transition duration-150"
                >
                  <td className="px-6 py-3 font-medium text-white">{item.seatType}</td>
                  <td className="px-6 py-3">
                    <span className="font-light text-gray-400">
                      {item.dayOfWeek === 0 ? "Chủ nhật" : `Thứ ${item.dayOfWeek + 1}`}
                    </span>
                  </td>
                  <td className="px-6 py-3 font-semibold text-green-400">
                    {item.price.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-6 py-3 text-center flex justify-center gap-2">
                    <Button
                      size="sm"
                      variant="yellow"
                      onClick={() => handleEdit(item)}
                      className="flex items-center gap-1"
                    >
                      <Edit className="w-4 h-4" /> Sửa
                    </Button>

                    <DeleteButton id={item.id} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-gray-500 py-10 italic">
                  Không có dữ liệu giá vé để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination totalPage={totalPage} onPageChange={handlePageChange} />
        </div>
      )}

      {/* Modal */}
     
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-gray-900 border border-gray-700 text-gray-200 rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-indigo-400">
              {editing ? "Chỉnh sửa giá vé" : "Thêm giá vé mới"}
            </DialogTitle>
          </DialogHeader>

          <SeatPriceForm
            seatTypes={seatTypes}
            initialData={editing}
            onSuccess={handleSuccess}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
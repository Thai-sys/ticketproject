"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Edit } from "lucide-react"
import { toast } from "sonner";
import { format } from "date-fns";
// import { SearchBar } from "@/components/search-bar";
import { NavPagination } from "@/components/nav-pagination";

import AddTimeslotForm from "./add-timteslot-form";
import DeleteTimeslotButton from "./delete-button";
import EditTimeslotForm from "./edit-timeslot-form";

export default function TimeslotTable({ timeslots = [], totalPage = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const page = Number(searchParams.get("page")) || 1;

  const [isAdding, setIsAdding] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const formatTime = (time) => {
    try {
      return format(new Date(time), "HH:mm");
    } catch {
      return "—";
    }
  };

  const getEndTime = (slot) => {
    try {
      const start = new Date(slot.startTime);
      const end = new Date(start.getTime() + (slot.duration || 0) * 60000);
      return format(end, "HH:mm");
    } catch {
      return "—";
    }
  };

  const handleRefresh = () => {
    router.replace(
      `/admin/timeslot?page=${page}&query=${encodeURIComponent(query)}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center flex-wrap gap-3 p-4 bg-gray-900/60 rounded-xl ">
         {/* <SearchBar

          placeholder="..."

          isPagination

          pageCursor="1"

          className="w-full sm:w-[300px]"

        /> */}
        <Button
          variant="green"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1 whitespace-nowrap shadow-lg hover:shadow-green-500/50 transition-shadow"
        >
          <Plus className="w-4 h-4" /> Thêm khung giờ
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-2xl">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900/80 text-gray-300 uppercase text-xs sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">
                Khung giờ bắt đầu
              </th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">
                Thời gian (phút)
              </th>
              <th className="px-6 py-3 text-left font-semibold tracking-wider">
                Thời gian kết thúc
              </th>
              <th className="px-6 py-3 text-center font-semibold w-[150px] tracking-wider"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700 text-gray-200">
            {timeslots.length > 0 ? (
              timeslots.map((slot) => (
                <tr
                  key={slot.timeSlotId}
                  className="hover:bg-gray-700/50 transition duration-200"
                >
                  <td className="px-6 py-4 font-medium text-white">
                    {formatTime(slot.startTime)}
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {slot.duration || "—"}
                  </td>
                  <td className="px-6 py-4 font-medium text-white">
                    {getEndTime(slot)}
                  </td>
                  <td className="px-6 py-4 flex justify-center gap-2 whitespace-nowrap">
                    <Button
  size="sm"
  variant="yellow"
  onClick={() => setEditingSlot(slot)}
>
  <Edit className="w-4 h-4 mr-1" />
  Sửa
</Button>
                    <DeleteTimeslotButton
                      timeSlotId={slot.timeSlotId}
                      onDeleted={handleRefresh}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center text-gray-500 py-10 italic">
                  Không có khung giờ nào để hiển thị
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(newPage) =>
              router.replace(
                `/admin/timeslot?page=${newPage}&query=${encodeURIComponent(
                  query
                )}`
              )
            }
          />
        </div>
      )}

      {isAdding && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg shadow-3xl transform transition-all duration-300 scale-100 opacity-100">
            <AddTimeslotForm
              onClose={() => setIsAdding(false)}
              onSaved={() => {
                setIsAdding(false);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}

      {editingSlot && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-lg shadow-3xl transform transition-all duration-300 scale-100 opacity-100">
            <EditTimeslotForm
              timeSlot={editingSlot}
              onClose={() => setEditingSlot(null)}
              onUpdated={() => {
                setEditingSlot(null);
                handleRefresh();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getCinemas } from "@/actions/cinema-action";
import { getRooms } from "@/actions/room-action";
import { addSeat } from "@/actions/seat-action";
import { SeatTypeDropdown } from "./seat-type-dropdown";

import { toast } from "sonner";

export function CreateSeatForm({ onClose, onSaved }) {
  const [cinemas, setCinemas] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState({
    cinemaName: "",
    roomId: "",
    row: "",
    seatNumber: "",
    seatType: "STANDARD",
  });

  //  Load toàn bộ rạp (tất cả các page)
  useEffect(() => {
    const fetchAllCinemas = async () => {
      try {
        setLoading(true);
        let allCinemas = [];
        let currentPage = 1;
        let hasMore = true;

        while (hasMore) {
          const res = await getCinemas({ page: currentPage, search: "" });
          const data = res?.data || [];
          allCinemas = [...allCinemas, ...data];

          if (data.length < 10) hasMore = false;
          else currentPage++;
        }

        // loại trùng nếu có
        const unique = Array.from(
          new Map(allCinemas.map((c) => [c.cinemaId, c])).values()
        );
        setCinemas(unique);
      } catch (err) {
        console.error("Lỗi khi tải danh sách rạp:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCinemas();
  }, []);

  //  Khi chọn rạp → load phòng thuộc rạp đó
  useEffect(() => {
    const fetchRooms = async () => {
      if (!values.cinemaName) {
        setRooms([]);
        setValues((prev) => ({ ...prev, roomId: "" }));
        return;
      }
      try {
        setLoading(true);
        const res = await getRooms({
          cinemaName: values.cinemaName,
          page: 1,
          search: "",
        });
        setRooms(res?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải phòng:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, [values.cinemaName]);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!values.cinemaName) {
    toast.warning("Vui lòng chọn rạp chiếu!");
    return;
  }
  if (!values.roomId) {
    toast.warning("Vui lòng chọn phòng!");
    return;
  }

  try {
    setLoading(true);
    const res = await addSeat(values.roomId, {
      row: values.row,
      seatNumber: Number(values.seatNumber),
      seatType: values.seatType,
    });

    
    if (res.data) {
      toast.success(" Thêm ghế thành công");
      //tắt form
    //   onSaved?.();

    } else {
      toast.error(res.message || "Thêm ghế thất bại!");
    }
  } catch (err) {
 
    toast.error("Có lỗi xảy ra!");
  } finally {
    setLoading(false);
  }
};


  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-2xl font-semibold text-white">Thêm ghế mới</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Chọn rạp */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Rạp chiếu</label>
          <select
            value={values.cinemaName}
            onChange={(e) =>
              setValues({
                ...values,
                cinemaName: e.target.value,
                roomId: "", // reset phòng khi đổi rạp
              })
            }
            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white"
          >
            <option value="">-- Chọn rạp chiếu --</option>
            {cinemas.map((c) => (
              <option key={c.cinemaId} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Chọn phòng */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Phòng chiếu</label>
          <select
            value={values.roomId}
            onChange={(e) =>
              setValues({
                ...values,
                roomId: e.target.value,
              })
            }
            disabled={!values.cinemaName}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white disabled:opacity-50"
          >
            <option value="">
              {loading
                ? "Đang tải phòng..."
                : !values.cinemaName
                ? ""
                : "-- Chọn phòng --"}
            </option>
            {rooms.map((r) => (
              <option key={r.roomId} value={r.roomId}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* Loại ghế */}
<SeatTypeDropdown
  value={values.seatType}
  onChange={(seatType) => {
    setValues((prev) => ({
      ...prev,
      seatType,
      row: seatType?.length === 1 ? seatType.toUpperCase() : prev.row, // nếu seatType là 1 ký tự thì gán làm hàng
    }));
  }}
/>


        {/* Hàng */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Hàng</label>
          <input
            type="text"
            value={values.row}
            onChange={(e) => setValues({ ...values, row: e.target.value })}
            placeholder="VD: A"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white"
            required
          />
        </div>

        {/* Số ghế */}
        <div>
          <label className="block text-sm mb-1 text-gray-300">Số ghế</label>
          <input
            type="number"
            value={values.seatNumber}
            onChange={(e) =>
              setValues({ ...values, seatNumber: e.target.value })
            }
            placeholder="Số thứ tự ghế"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white"
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Đang lưu..." : "Thêm ghế"}
        </Button>
      </div>
    </form>
  );
}

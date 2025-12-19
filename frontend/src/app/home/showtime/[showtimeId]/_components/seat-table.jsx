"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import ScreenDisplay from "./screen";
import SelectedSeats from "./selectedseat";
import ComboTable from "./combo-table";
import BillSummary from "./bill-table";
import { getAllCombo } from "@/actions/combo-action";
import { getSeatsByShowtime } from "@/actions/seat-action";
export default function SeatTable({ seatsData, showtimeId }) {
  const router = useRouter();

  // === State ===
  const [seats, setSeats] = useState(seatsData.seats || []);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showSeatsModal, setShowSeatsModal] = useState(true);
  const [showCombo, setShowCombo] = useState(false);
  const [showBill, setShowBill] = useState(false);
  const [selectedCombos, setSelectedCombos] = useState([]);
  const [totalBill, setTotalBill] = useState(0);
  const [comboList, setComboList] = useState([]);

  // === Lấy danh sách combo ===
  useEffect(() => {
    const fetchCombos = async () => {
      const res = await getAllCombo();
      if (res.ok) setComboList(res.data);
    };
    fetchCombos();
  }, []);

  


  // === Gom ghế theo hàng ===
  const groupedByRow = useMemo(() => {
    const grouped = seats.reduce((acc, seat) => {
      if (!acc[seat.row]) acc[seat.row] = [];
      acc[seat.row].push(seat);
      return acc;
    }, {});
    Object.keys(grouped).forEach(row => {
      grouped[row].sort((a, b) => a.seatNumber - b.seatNumber);
    });
    return grouped;
  }, [seats]);

  // === Chọn ghế ===
  const handleSelectSeat = (seat) => {
    if (seat.isBooked) return;
    setSelectedSeats(prev => {
      const exists = prev.find(s => s.seatId === seat.seatId);
      return exists ? prev.filter(s => s.seatId !== seat.seatId) : [...prev, seat];
    });
  };

  const totalSeatPrice = selectedSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);

  // === Xác nhận ghế → mở combo ===
  const handleBooking = () => {
    if (selectedSeats.length === 0) return;
    setShowSeatsModal(false);
    setShowCombo(true);
  };

  // === Xác nhận combo → mở bill ===
  const handleConfirmCombo = (comboData) => {
    const selectedComboDetails = Object.entries(comboData)
      .map(([comboId, qty]) => {
        const combo = comboList.find(c => c.comboId == comboId);
        if (!combo || qty === 0) return null;
        return {
          id: combo.comboId,
          name: combo.name,
          description: combo.description,
          price: combo.price,
          qty
        };
      })
      .filter(Boolean);

    setSelectedCombos(selectedComboDetails);
    const comboTotal = selectedComboDetails.reduce((sum, c) => sum + c.price * c.qty, 0);
    setTotalBill(totalSeatPrice + comboTotal);

    setShowCombo(false);
    setShowBill(true);
  };

  // === Khi thanh toán thành công ===
const handlePaymentSuccess = async () => {
  setShowBill(false);
  setShowCombo(false);
  setShowSeatsModal(false);
  setSelectedSeats([]);
  setSelectedCombos([]);
  setTotalBill(0);


  try {
    const res = await getSeatsByShowtime(showtimeId);
    if (res.ok) {
      setSeats(res.data.seats || []);
    } else {
      console.error("Lỗi khi fetch lại ghế:", res.message);
    }
  } catch (err) {
    console.error("Lỗi khi fetch lại ghế:", err);
  }

  setShowSeatsModal(true); // mở lại modal ghế để chọn tiếp
};


  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0d0d0d] to-[#1a0000] text-white flex flex-col items-center py-10 px-6">
      {/* Back button */}
      <div className="w-full max-w-3xl mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-300 hover:text-red-500 transition"
        >
          <ArrowLeft size={20} />
          <span>Quay lại</span>
        </button>
      </div>

      <ScreenDisplay />

      {/* Ghế */}
      <div className="bg-[#141414] p-8 rounded-2xl shadow-lg border border-gray-800">
        <div className="space-y-4">
          {Object.entries(groupedByRow).map(([row, rowSeats]) => (
            <div key={row} className="flex items-center gap-3 justify-center">
              <span className="w-6 text-gray-400 font-semibold">{row}</span>
              <div className="flex gap-2">
                {rowSeats.map(seat => {
                  const isSelected = selectedSeats.some(s => s.seatId === seat.seatId);
                  return (
                    <motion.div
                      key={seat.seatId}
                      onClick={() => handleSelectSeat(seat)}
                      whileHover={!seat.isBooked ? { scale: 1.1 } : {}}
                      className={`w-9 h-9 flex items-center justify-center rounded-md text-sm font-semibold border transition-all duration-200
                        ${seat.isBooked
                          ? "bg-gray-500/60 border-gray-500 cursor-not-allowed text-gray-200"
                          : isSelected
                          ? "bg-yellow-500 border-yellow-400 text-black"
                          : "bg-red-600 border-red-500 hover:bg-red-500 text-white cursor-pointer"
                        }`}
                      title={`Ghế ${row}${seat.seatNumber}`}
                    >
                      {seat.seatNumber}
                    </motion.div>
                  );
                })}
              </div>
              <span className="w-6 text-gray-400 font-semibold">{row}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Ghi chú */}
      <div className="flex gap-6 mt-8 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-red-600 rounded-sm border border-red-500" />
          <span>Ghế trống</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-yellow-500 rounded-sm border border-yellow-400" />
          <span>Đang chọn</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gray-500/60 rounded-sm border border-gray-500" />
          <span>Đã đặt</span>
        </div>
      </div>

      {/* SelectedSeats */}
      {showSeatsModal && selectedSeats.length > 0 && !showBill && (
        <SelectedSeats
          selectedSeats={selectedSeats}
          totalPrice={totalSeatPrice}
          onBooking={handleBooking}
        />
      )}

      {/* ComboTable */}
      {showCombo && (
        <ComboTable
          onConfirm={handleConfirmCombo}
          onClose={() => {
            setShowCombo(false);
            setShowSeatsModal(true);
          }}
        />
      )}

      {/* BillSummary */}
      {showBill && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <BillSummary
  selectedSeats={selectedSeats}
  selectedCombos={selectedCombos}
  totalSeatPrice={totalSeatPrice}
  totalBill={totalBill}
  showtimeId={showtimeId}
  onClose={handlePaymentSuccess} // callback SeatTable
/>

        </div>
      )}
    </div>
  );
}

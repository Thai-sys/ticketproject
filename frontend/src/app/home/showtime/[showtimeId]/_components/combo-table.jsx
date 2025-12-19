"use client";

import { useEffect, useState } from "react";
import { getAllCombo } from "@/actions/combo-action";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function ComboTable({ onConfirm, onClose }) {
  const [combos, setCombos] = useState([]);
  const [selectedCombos, setSelectedCombos] = useState({});

  useEffect(() => {
    const fetchCombos = async () => {
      const res = await getAllCombo();
      if (res.ok) setCombos(res.data);
      else alert("Lấy danh sách combo thất bại");
    };
    fetchCombos();
  }, []);

  const handleChangeQuantity = (comboId, delta) => {
    const id = comboId.toString();
    setSelectedCombos((prev) => ({
      ...prev,
      [id]: Math.max((prev[id] || 0) + delta, 0),
    }));
  };

  const totalComboPrice = combos.reduce((sum, combo) => {
    const qty = selectedCombos[combo.comboId.toString()] || 0;
    return sum + qty * combo.price;
  }, 0);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      >
        <motion.div
          initial={{ scale: 0.85, y: -40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, y: -40 }}
          className="bg-[#1a1a1a] p-6 rounded-2xl shadow-xl border border-gray-800 w-full max-w-3xl text-white relative"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold"
          >
            ×
          </button>

          <h2 className="text-2xl font-semibold mb-5">Chọn Bắp & nước</h2>

          {/* LIST */}
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {combos.map((combo) => {
              const qty = selectedCombos[combo.comboId.toString()] || 0;
              return (
                <div
                  key={combo.comboId}
                  className="flex p-3 bg-[#242424] rounded-xl shadow-md border border-gray-700"
                >
                  {/* IMAGE */}
                  <img
                    src={`http://localhost:5000/uploads/combo/${combo.image}`}
                    alt={combo.name}
                    className="w-24 h-24 object-cover rounded-lg mr-4 shadow-md"
                  />

                  {/* INFO */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-lg font-bold text-white">{combo.name}</p>

                      {combo.description && (
                        <p className="text-gray-400 text-sm mt-1">{combo.description}</p>
                      )}
                    </div>

                    <p className="text-yellow-400 font-semibold mt-2">
                      {combo.price.toLocaleString("vi-VN")} đ
                    </p>
                  </div>

                  {/* Quantity Controller */}
                  <div className="flex flex-col items-center justify-center gap-2 ml-4">
                    <Button
                      onClick={() => handleChangeQuantity(combo.comboId, 1)}
                      className="w-9 h-9 rounded-full bg-red-600 hover:bg-red-500 text-lg"
                    >
                      +
                    </Button>

                    <span className="text-xl font-semibold">{qty}</span>

                    <Button
                      onClick={() => handleChangeQuantity(combo.comboId, -1)}
                      className="w-9 h-9 rounded-full bg-gray-600 hover:bg-gray-500 text-lg"
                    >
                      -
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center mt-6">
            <span className="text-xl font-bold text-yellow-400">
              Tổng: {totalComboPrice.toLocaleString("vi-VN")} đ
            </span>

            <Button
              onClick={() => onConfirm(selectedCombos)}
              className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-xl text-lg"
            >
              Xác nhận
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

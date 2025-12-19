// "use client";

// import { useState, useEffect } from "react";
// import { getPaymentMethods, confirmPaymentMock } from "@/actions/payment-aciton";
// import { toast } from "react-hot-toast";

// export default function PaymentMethods({ bookingId, amount, onPaymentSuccess }) {
//   const [methods, setMethods] = useState([]);
//   const [selectedMethod, setSelectedMethod] = useState("");
//   const [loadingMethods, setLoadingMethods] = useState(true);
//   const [paymentLoading, setPaymentLoading] = useState(false);

//   useEffect(() => {
//     const fetchMethods = async () => {
//       try {
//         const res = await getPaymentMethods();
//         if (res.ok) setMethods(res.data);
//         else setMethods([]);
//       } catch (err) {
//         console.error(err);
//         setMethods([]);
//       } finally {
//         setLoadingMethods(false);
//       }
//     };
//     fetchMethods();
//   }, []);

//   const handlePay = async () => {
//     if (!selectedMethod) {
//       toast.error("Vui lòng chọn phương thức thanh toán");
//       return;
//     }

//     setPaymentLoading(true);
//     try {
//       const resConfirm = await confirmPaymentMock({ bookingId, method: selectedMethod, amount });
//       if (!resConfirm.ok) throw new Error(resConfirm.message);

//       toast.success("Thanh toán thành công!");

//       // Gọi callback để SeatTable biết thanh toán thành công
//       if (onPaymentSuccess) onPaymentSuccess();
//     } catch (err) {
//       console.error(err);
//       toast.error("Thanh toán thất bại: " + err.message);
//     } finally {
//       setPaymentLoading(false);
//     }
//   };

//   if (loadingMethods) return <p>Đang tải phương thức thanh toán...</p>;
//   if (methods.length === 0) return <p>Không có phương thức thanh toán</p>;

//   return (
//     <div className="p-4 bg-gray-50 rounded-md space-y-4">
//       <label className="font-semibold mb-2 block">Chọn phương thức thanh toán:</label>
//       <select
//         value={selectedMethod}
//         onChange={(e) => setSelectedMethod(e.target.value)}
//         className="w-full px-3 py-2 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
//       >
//         <option value="" disabled>-- Chọn phương thức --</option>
//         {methods.map((method) => (
//           <option key={method} value={method}>{method}</option>
//         ))}
//       </select>

//       <button
//         className="w-full bg-green-600 text-white font-semibold py-2 rounded hover:bg-green-700 disabled:opacity-50"
//         onClick={handlePay}
//         disabled={!selectedMethod || paymentLoading}
//       >
//         {paymentLoading ? "Đang xử lý..." : "Xác nhận thanh toán"}
//       </button>
//     </div>
//   );
// }
import { useState, useEffect } from "react";
import { 
  getPaymentMethods, 
  confirmPaymentMock,
  createMomoPayment 
} from "@/actions/payment-aciton";
import { toast } from "react-hot-toast";

export default function PaymentMethods({ bookingId, amount, onPaymentSuccess }) {
  const [methods, setMethods] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState("");
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    const fetchMethods = async () => {
      const res = await getPaymentMethods();
      if (res.ok) setMethods(res.data);
      setLoadingMethods(false);
    };
    fetchMethods();
  }, []);

  const handlePay = async () => {
  if (!selectedMethod) {
    toast.error("Vui lòng chọn phương thức thanh toán");
    return;
  }

  setPaymentLoading(true);

  try {
    // --- Nếu chọn MOMO ---
    if (selectedMethod === "MOMO") {
      const momoRes = await createMomoPayment({ bookingId, amount });

      if (!momoRes.ok) throw new Error(momoRes.message);

      // Gọi BE mock confirm success ngay, chỉ gửi bookingId
      const confirmRes = await confirmPaymentMock({ bookingId, method: "MOMO", amount });
      if (!confirmRes.ok) throw new Error(confirmRes.message);

      toast.success("Thanh toán MOMO thành công (giả lập)!");
      onPaymentSuccess && onPaymentSuccess();

      // Nếu muốn, vẫn có thể mở Momo test ở tab mới
      window.open(momoRes.data.payUrl, "_blank");
      return; // dừng ở đây
    }

    // --- Nếu chọn MOCK ---
    const mockRes = await confirmPaymentMock({ bookingId, method: selectedMethod, amount });
    if (!mockRes.ok) throw new Error(mockRes.message);

    toast.success("Thanh toán thành công!");
    onPaymentSuccess && onPaymentSuccess();

  } catch (err) {
    toast.error("Lỗi thanh toán: " + err.message);
  } finally {
    setPaymentLoading(false);
  }
};


  if (loadingMethods) return <p>Đang tải phương thức thanh toán...</p>;

  return (
    <div className="p-4 bg-gray-50 rounded-md space-y-4">
      <label className="font-semibold mb-2 block">Chọn phương thức thanh toán:</label>
      <select
        value={selectedMethod}
        onChange={(e) => setSelectedMethod(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded bg-white"
      >
        <option value="">-- Chọn phương thức --</option>
        {methods.map(m => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>

      <button
        className="w-full bg-green-600 text-white font-semibold py-2 rounded"
        onClick={handlePay}
        disabled={!selectedMethod || paymentLoading}
      >
        {paymentLoading ? "Đang xử lý..." : "Xác nhận thanh toán"}
      </button>
    </div>
  );
}

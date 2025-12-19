"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  X,
  Ticket,
  User,
  Clock,
  Calendar,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  Clock as ClockIcon,
} from "lucide-react";
import { NavPagination } from "@/components/nav-pagination";
import RefunedUser from "./refuned-user"; 

// Hàm định dạng 
const formatStatus = (status) => {
  switch (status) {
    case "PENDING":
      return {
        text: "ĐANG CHỜ",
        className: "bg-yellow-400 text-gray-900 border-yellow-300",
        icon: <AlertTriangle className="w-4 h-4" />,
      };
    case "APPROVED":
      return {
        text: "ĐÃ DUYỆT",
        className: "bg-green-600 text-white border-green-500",
        icon: <CheckCircle className="w-4 h-4" />,
      };
    case "REJECTED":
      return {
        text: "ĐÃ TỪ CHỐI",
        className: "bg-red-600 text-white border-red-500",
        icon: <X className="w-4 h-4" />,
      };
    default:
      return {
        text: status,
        className: "bg-gray-500 text-white border-gray-400",
        icon: null,
      };
  }
};

// Hàm định dạng ngày/giờ
const formatShowtime = (date, time) => {
  if (!date) return "-";
  const dateStr = new Date(date).toLocaleDateString("vi-VN");
  const timeStr = time
    ? new Date(time).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
  return timeStr ? `${dateStr} (${timeStr})` : dateStr;
};


export default function RequestListModal({ 
  open,
  onClose,
  requests = [],
  totalPage = 1,
  currentPage = 1,
  onPageChange,
  onUpdateRequest, 
  loading = false, 
}) {
 
  const [selectedRequest, setSelectedRequest] = useState(null); 

  if (!open) return null;

  // Xử lý đóng Modal xử lý (RefunedUser)
  const handleRefunedModalClose = () => {
    setSelectedRequest(null);
  };

  // Xử lý khi request được cập nhật thành công (từ bên trong RefunedUser)
  const handleRequestUpdated = () => {
    handleRefunedModalClose(); // Đóng modal xử lý
    // Gọi callback prop để component cha biết và tải lại danh sách
    if (onUpdateRequest) {
      onUpdateRequest(); 
    }
  };

  return (
    <>
      {/* Main Modal Danh sách */}
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-gray-900 border border-gray-700 p-8 rounded-2xl w-full max-w-6xl shadow-2xl transform transition-all duration-300 ease-out">
          
          {/* Header Modal */}
          <div className="flex justify-between items-center pb-4 border-b border-gray-700 mb-6">
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
              Danh sách yêu cầu hoàn vé
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:bg-gray-700/50"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Danh sách yêu cầu */}
          {loading ? (
             <div className="text-center py-10 text-gray-400">Đang tải...</div>
          ) : requests.length > 0 ? (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              {requests.map((r) => {
                const statusInfo = formatStatus(r.status);
                const totalAmount = Number(r.totalInvoiceAmount);
                
                return (
                  <div
                    key={r.id}
                    className="p-5 rounded-xl bg-gray-800 border border-gray-700 hover:border-indigo-500 transition duration-300 shadow-lg"
                  >
                    {/* Header Item */}
                    <div className="flex justify-between items-start border-b border-gray-700/50 pb-3 mb-3">
                      <div className="text-sm font-light text-gray-400 flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-indigo-400" />
                          ID Đơn đặt: <span className="text-white font-bold text-base">{r.bookingId}</span>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs uppercase border-2 ${statusInfo.className}`}
                      >
                        {statusInfo.icon}
                        <span className="font-bold">{statusInfo.text}</span>
                      </div>
                    </div>

                    {/* Body: Thông tin chi tiết */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      
                      {/* Cột 1: User Info */}
                      <div className="space-y-2 col-span-1">
                        <p className="text-gray-300 flex items-start gap-2">
                          <User className="w-4 h-4 mt-0.5 text-yellow-500 flex-shrink-0" />
                          <span className="font-bold">Người dùng:</span>{" "}
                          {r.user?.fullName || "-"}
                        </p>
                        <p className="text-gray-400 ml-6 break-words">
                          <span className="font-medium">Email:</span> {r.user?.email || "-"}
                        </p>
                        <p className="text-gray-400 ml-6">
                          <span className="font-medium">Phone:</span> {r.user?.phone || "-"}
                        </p>
                        <p className="text-gray-400 ml-6">
                          <span className="font-medium">SĐT TK Ngân hàng:</span> {r.user?.bankAccount || "-"}
                        </p>
                        <p className="text-gray-400 ml-6">
                          <span className="font-medium">Ngân Hàng:</span> {r.user?.bankName || "-"}
                        </p>
                      </div>

                      {/* Cột 2: Lý do hủy */}
                      <div className="space-y-2 col-span-1">
                          <p className="text-gray-300 flex items-start gap-2">
                          <MessageSquare className="w-4 h-4 mt-0.5 text-orange-500 flex-shrink-0" />
                          <span className="font-bold">Lý do hủy:</span>{" "}
                          <span className="italic text-gray-300">{r.userReason || "Không cung cấp"}</span>
                        </p>
                        {/* {r.adminNote && (
                          <p className="text-gray-400 flex items-start gap-2 ml-0">
                            <span className="font-bold text-sm text-red-400">Ghi chú Admin:</span> 
                            <span className="text-red-300 italic">{r.adminNote}</span>
                          </p>
                        )} */}
                      </div>
                      
                      {/* Cột 3: Booking Info (Phim & Suất chiếu) */}
                      <div className="space-y-2 col-span-1">
                        <p className="text-gray-300 flex items-start gap-2">
                          <Calendar className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
                          <span className="font-bold">Phim:</span>{" "}
                          <span className="text-white font-medium">{r.booking?.movieTitle || "-"}</span>
                        </p>
                        <p className="text-gray-400 ml-6">
                          <Clock className="w-3 h-3 inline-block mr-1 text-green-400" />
                          <span className="font-medium">Ngày chiếu:</span> {formatShowtime(r.booking?.showDate, r.booking?.startTime)}
                        </p>
                        <p className="text-gray-400 ml-6">
                          <span className="font-medium">Ghế:</span>{" "}
                          <span className="text-yellow-400 font-code">
                          {r.booking?.seats?.length ? r.booking.seats.join(", ") : "-"}
                          </span>
                        </p>
                      </div>

                      {/* Cột 4: Payment & Combo */}
                      <div className="space-y-2 col-span-1">
                          <p className="text-lg font-bold text-green-400 flex items-center gap-2">
                          {totalAmount.toLocaleString()} <span className="text-sm font-semibold text-gray-300">VND</span>
                        </p>
                        <p className="text-gray-400 text-xs ml-0">
                            <ClockIcon className="w-3 h-3 inline-block mr-1 text-gray-500" />
                            Yêu cầu lúc: {new Date(r.createdAt).toLocaleString("vi-VN")}
                        </p>
                        <details className="text-gray-400 cursor-pointer pt-1">
                          <summary className="font-bold text-sm text-indigo-300 hover:text-indigo-400">
                              + Chi tiết Combo ({r.booking?.combos?.length || 0})
                          </summary>
                          <div className="mt-2 pl-3 space-y-1">
                            {r.booking?.combos?.length ? (
                              r.booking.combos.map((c, index) => (
                                <p key={index} className="text-xs text-gray-400">
                                  <span className="text-white font-medium">{c.name}</span> x{c.quantity} -{" "}
                                  <span className="text-yellow-300">{c.totalPrice.toLocaleString()} VND</span>
                                </p>
                              ))
                            ) : (
                              <p className="text-xs italic text-gray-500">Không có combo</p>
                            )}
                          </div>
                        </details>
                      </div>
                        
                    </div>
                    
                    {/* Nút Xử lý */}
                    {r.status === "PENDING" && (
                      <div className="flex justify-end mt-4">
                        <Button
                          variant="outline"
                          className="text-indigo-400 hover:bg-indigo-700/30"
                          onClick={() => setSelectedRequest(r)} // Mở modal RefunedUser
                        >
                          Xử lý yêu cầu
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <Ticket className="w-12 h-12 mx-auto text-gray-600 mb-3" />
              <p className="text-gray-400 text-lg">
                {loading ? "Đang tải..." : "Không có yêu cầu hủy vé nào."}
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPage > 1 && onPageChange && (
            <div className="flex justify-center pt-4">
              <NavPagination
                totalPage={totalPage}
                currentPage={currentPage}
                onPageChange={onPageChange} 
              />
            </div>
          )}
          
        </div>
      </div>
      
      {/* 2. Modal Xử lý (RefunedUser) */}
      {selectedRequest && (
        <RefunedUser
          request={selectedRequest} 
          onClose={handleRefunedModalClose} // Đóng modal xử lý
          onUpdated={handleRequestUpdated} // Gọi khi xử lý thành công
        />
      )}
    </>
  );
}
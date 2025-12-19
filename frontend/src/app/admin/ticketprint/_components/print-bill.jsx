import jsPDF from "jspdf";

// Hàm bỏ dấu tiếng Việt
const removeVietnameseTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};

// Format ngày: YYYY-MM-DD → DD/MM/YYYY
const formatDateOnly = (dateStr) => {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("vi-VN");
};

// Format giờ: 2025-12-04T17:00:00.000Z → 17:00
const formatTimeOnly = (dateStr) => {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
};

// Hàm format tiền
const formatCurrency = (amount) => {
  if (typeof amount !== "number" || isNaN(amount)) return "0 đ";
  return amount.toLocaleString("vi-VN") + " đ";
};

export const printBillPDF = (ticketData) => {
  const doc = new jsPDF();
  let y = 10;

  const movieTitle = removeVietnameseTones(ticketData.movieTitle);
  const showDate = formatDateOnly(ticketData.showDate);
  const startTime = formatTimeOnly(ticketData.startTime);

  doc.setFontSize(16);
  doc.text("THONG TIN VE XEM PHIM", 10, y);
  y += 10;

  doc.setFontSize(12);
  doc.text(`Booking ID: ${ticketData.bookingId}`, 10, y); y += 8;
  doc.text(`Phim: ${movieTitle}`, 10, y); y += 8;
  doc.text(`Ngay chieu: ${showDate}`, 10, y); y += 8;
  doc.text(`Gio bat dau: ${startTime}`, 10, y); y += 8;

  doc.text(`Rap: ${ticketData.cinemaName}`, 10, y); y += 8;
  doc.text(`Phong: ${ticketData.roomName}`, 10, y); y += 8;

  doc.text(`Khach hang: ${ticketData.userName}`, 10, y); y += 8;
  doc.text(`Email: ${ticketData.userEmail}`, 10, y); y += 8;

  // Ghế
  if (ticketData.seats && ticketData.seats.length > 0) {
    doc.text("Ghe:", 10, y); y += 6;
    ticketData.seats.forEach((s) => {
      doc.text(`- ${s.seatType}${s.seatNumber} : ${formatCurrency(s.price)}`, 12, y);
      y += 6;
    });
  }

  // Combo
  if (ticketData.combos && ticketData.combos.length > 0) {
    doc.text("Combo:", 10, y); y += 6;
    ticketData.combos.forEach((c) => {
      doc.text(`- ${c.name} x${c.quantity} : ${formatCurrency(c.total)}`, 12, y);
      y += 6;
    });
  } else {
    doc.text("Combo: Khong co", 10, y); y += 8;
  }

  // Coupon
  if (ticketData.coupon) {
    doc.text(`Giam gia coupon (${ticketData.coupon.code}): -${formatCurrency(ticketData.discountFromCoupon)}`, 10, y);
    y += 8;
  }

  // Điểm tích lũy
  if (ticketData.loyaltyPointsUsed > 0) {
    doc.text(`Giam gia diem tich luy (${ticketData.loyaltyPointsUsed} diem): -${formatCurrency(ticketData.discountFromLoyalty)}`, 10, y);
    y += 8;
  }

  // Tổng tiền & thanh toán
  doc.text(`Tong tien: ${formatCurrency(ticketData.totalAmount)}`, 10, y); y += 8;
  doc.text(`Tong thanh toan: ${formatCurrency(ticketData.totalPrice)}`, 10, y); y += 8;

  doc.save(`bill-${ticketData.bookingId}.pdf`);
};

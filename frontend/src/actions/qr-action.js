"use server";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

/**
 * scanQR({ bookingId, file })
 * - bookingId: number | string
 * - file: File (từ input type="file")
 */
export const scanQR = async ({ bookingId, file } = {}) => {
  try {
    let res;

    // Nếu có file -> gửi multipart/form-data
    if (file) {
      const formData = new FormData();
      formData.append("qrImage", file); 
      if (bookingId) formData.append("bookingId", bookingId);

      res = await instanceAPI.post("/qr/scan", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    // Nếu chỉ có bookingId -> gửi JSON
    else if (bookingId) {
      res = await instanceAPI.post("/qr/scan", { bookingId });
    } else {
      throw new Error("Phải có bookingId hoặc file QR.");
    }

    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

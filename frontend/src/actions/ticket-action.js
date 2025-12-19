"use server";
import { revalidatePath } from "next/cache";
const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");


//        ADMIN


// Lấy toàn bộ vé
export const getTickets = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/tickets/getTicket", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Admin hủy vé khi quá hạn thanh toán
export const cancelTicket = async ({ bookingId }) => {
  if (!bookingId) throw new Error("Missing bookingId");

  try {
    const res = await instanceAPI.post(`/tickets/${bookingId}/cancelTicket`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Admin duyệt hoặc từ chối yêu cầu hủy vé
export const handleCancelRequest = async ({ id, status,adminNote }) => {
  // status = "APPROVED" | "REJECTED"
  try {
    const res = await instanceAPI.post(`/tickets/${id}/handleCancel`, {
      status,
      adminNote
    });
     revalidatePath("/admin/ticket");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Admin lấy danh sách yêu cầu hủy
export const getCancelRequests = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/tickets/getCancelRequest", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


//   USER


// Lấy vé của user
export const getTicketsByUser = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/tickets/getTicketByUser", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// User tạo vé (booking)
export const createTicket = async (data) => {
  try {
    const res = await instanceAPI.post("/tickets/createTicket", data);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// User gửi yêu cầu hủy vé
export const requestCancelTicket = async ({ id, userReason }) => {
  try {
    const res = await instanceAPI.post(`/tickets/${id}/requestCancel`, {
      userReason,
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

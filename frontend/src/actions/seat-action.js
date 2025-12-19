"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

//  Lấy danh sách ghế
export const getSeats = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/seats/", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Lấy danh sách ghế theo suất chiếu
export const getSeatsByShowtime = async (showtimeId) => {
  try {
    const res = await instanceAPI.get(`/seats/${showtimeId}/seats`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Thêm ghế mới
export const addSeat = async (roomId, values) => {
  try {
    const res = await instanceAPI.post(`/seats/${roomId}/addSeat`, values);
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Cập nhật thông tin ghế
export const updateSeat = async (seatId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/seats/${seatId}/updateSeat`,
      values
    );
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Bật/tắt ghế (active/inactive)
export const toggleSeat = async (seatId, isActive) => {
  try {
    const res = await instanceAPI.patch(`/seats/${seatId}/activeSeat`, {
      isActive,
    });
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa ghế
export const deleteSeat = async (seatId) => {
  try {
    const res = await instanceAPI.delete(`/seats/${seatId}/deleteSeat`);
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Thêm giá ghế
export const addSeatPrice = async (values) => {
  try {
    const res = await instanceAPI.post(`/seats/addSeatPrice`, values);
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa giá ghế
export const deleteSeatPrice = async (id) => {
  try {

    const res = await instanceAPI.delete(`/seats/${id}/deleteSeatPrice`);
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy danh sách loại ghế
export const getSeatTypes = async () => {
  try {
    const res = await instanceAPI.get(`/seats/types`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
//  Cập nhật giá ghế
export const updateSeatPrice = async (values) => {
  try {
    const res = await instanceAPI.patch(`/seats/updateSeatPrice`, values);
    revalidatePath("/seats");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Lấy danh sách giá vé 
export const getSeatPrices = async (params = {}) => {
  try {
    const res = await instanceAPI.get(`/seats/ticketPrices`, { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// Lấy danh sách rạp chiếu object params
export const getCinemas = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/cinemas/getAllCinema", {
      params, 
    });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


//  Tạo rạp mới
export const createCinema = async (values) => {
  try {
    const res = await instanceAPI.post("/cinemas/addCinema", values);
    revalidatePath("/cinemas");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Cập nhật rạp
export const updateCinema = async (cinemaId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/cinemas/${cinemaId}/updateCinema`,
      values
    );
    revalidatePath("/cinemas");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa rạp
export const deleteCinema = async (cinemaId) => {
  try {
    const res = await instanceAPI.delete(`/cinemas/${cinemaId}/deleteCinema`);
    revalidatePath("/cinemas");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

export const toggleActiveCinema = async (cinemaId, isActive) => {
  try {
    const res = await instanceAPI.patch(`/cinemas/${cinemaId}/toggleActive`, {
      isActive,
    });
    revalidatePath("/cinemas"); // cập nhật lại cache trang danh sách
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
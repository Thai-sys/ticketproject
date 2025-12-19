"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// Lấy danh sách suất chiếu (filter: title, date, cinemaName, roomName, page)
export const getShowtimes = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/showtimes/getAllShowTime", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy danh sách suất chiếu theo cinemaId
export const getShowtimesByCinemaId = async (cinemaId, params = {}) => {
  try {
    const res = await instanceAPI.get(
      `/showtimes/${cinemaId}/getShowTimeByCinameId`,
      { params }
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy danh sách suất chiếu theo movieId (có thể lọc theo cinemaId)
export const getShowtimesByMovieId = async (movieId, params = {}) => {
  try {
    const res = await instanceAPI.get(
      `/showtimes/${movieId}/getShowtimeByMovieId`,
      { params }
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


// Lấy chi tiết suất chiếu
export const getShowtimeById = async (showtimeId) => {
  try {
    const res = await instanceAPI.get(
      `/showtimes/${showtimeId}/getShowtimeById`
    );
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Tạo suất chiếu mới
export const createShowtime = async (values) => {
  try {
    const res = await instanceAPI.post("/showtimes/addShowTime", values);
    revalidatePath("/showtimes");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Xóa suất chiếu
export const deleteShowtime = async (showtimeId) => {
  try {
    const res = await instanceAPI.delete(
      `/showtimes/${showtimeId}/deleteShowTime`
    );
    revalidatePath("/showtimes");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

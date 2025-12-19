"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

//  Lấy danh sách phim (có thể lọc theo title, genres, page)
export const getMovies = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/movies/getMovie", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
//  Tạo phim mới
export const createMovie = async (values) => {
  try {
    const res = await instanceAPI.post("/movies/addMovie", values);
    // Tự động reload cache route /movies nếu có
    revalidatePath("/movies");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Upload poster phim (multipart/form-data)
export const uploadPoster = async (movieId, formData) => {
  try {
    const res = await instanceAPI.patch(`/movies/${movieId}/uploadPoster`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    revalidatePath("/movies");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Cập nhật phim
export const updateMovie = async (movieId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/movies/${movieId}/updateMovie`,
      values
    );
    revalidatePath("/movies");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa phim
export const deleteMovie = async (movieId) => {
  try {
    const res = await instanceAPI.delete(`/movies/${movieId}/deleteMovie`);
    revalidatePath("/movies");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Lấy thông tin 1 phim theo ID
export const getMovieById = async (movieId) => {
  try {
    const res = await instanceAPI.get(`/movies/${movieId}/getMovieById/`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

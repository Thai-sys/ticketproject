"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// Lấy tất cả review 
export const getAllReviews = async (params = {}) => {
  try {
    const res = await instanceAPI.get("/reviews/getAllReview", { params });
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};


// Lấy review theo movieId
export const getReviewsByMovie = async (movieId) => {
  try {
    const res = await instanceAPI.get(`/reviews/${movieId}/getReviewByMovie`);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Thêm review
export const addReview = async (values) => {
  try {
    const res = await instanceAPI.post("/reviews/addReview", values);
    revalidatePath("/reviews"); // revalidate path nếu có page review
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Chỉnh sửa review
export const editReview = async (reviewId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/reviews/${reviewId}/editReview`,
      values
    );
    revalidatePath("/reviews");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Xóa review
export const deleteReview = async (reviewId) => {
  try {
    const res = await instanceAPI.delete(`/reviews/${reviewId}/deleteReview`);
    revalidatePath("/reviews");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

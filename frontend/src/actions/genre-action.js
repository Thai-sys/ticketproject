"use server";

import instanceAPI, { successResponse, errorResponse } from "@/lib/axios";

// Lấy danh sách thể loại
export const getAllGenres = async () => {
  try {
    const res = await instanceAPI.get("/genres/all");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

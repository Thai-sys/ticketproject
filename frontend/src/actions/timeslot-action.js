"use server";

import { revalidatePath } from "next/cache";

const {
  default: instanceAPI,
  successResponse,
  errorResponse,
} = require("@/lib/axios");

// Lấy tất cả timeslot
export const getAllTimeSlots = async () => {
  try {
    const res = await instanceAPI.get("/timeslots/all");
    return {
      data: res.data.data || [],
    };
  } catch (error) {
    return { data: [] };
  }
};

// Lấy timeslot khả dụng
export const getAvailableTimeSlots = async ({ roomId, date }) => {
  try {
    const res = await instanceAPI.get("/timeslots/available", {
      params: { roomId, date },
    });
    return { data: res.data.data || [] };
  } catch (error) {
    return { data: [] };
  }
};

// Tạo timeslot mới
export const createTimeSlot = async (values) => {
  try {
    const res = await instanceAPI.post("/timeslots/addTimeSlot", values);
    revalidatePath("/admin/timeslots");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Cập nhật timeslot
export const updateTimeSlot = async (timeSlotId, values) => {
  try {
    const res = await instanceAPI.put(
      `/timeslots/${timeSlotId}/updateTimeSlot`,
      values
    );
    revalidatePath("/admin/timeslots");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

// Xóa timeslot
export const deleteTimeSlot = async (timeSlotId) => {
  try {
    const res = await instanceAPI.delete(
      `/timeslots/${timeSlotId}/deleteTimeSlot`
    );
    revalidatePath("/admin/timeslots");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

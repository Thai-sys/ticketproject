"use server";

import instanceAPI, { successResponse, errorResponse } from "@/lib/axios";
import { revalidatePath } from "next/cache";


export const getAllCombo = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/combos/getAllCombo?${query}` : "/combos/getAllCombo";

    const res = await instanceAPI.get(url);
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Thêm combo
export const addCombo = async (values) => {
  try {
    const res = await instanceAPI.post("/combos/addCombo", values);
    revalidatePath("/admin/combo");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Xóa combo
export const deleteCombo = async (comboId) => {
  try {
    const res = await instanceAPI.delete(`/combos/${comboId}/deleteCombo`);
    revalidatePath("/admin/combo");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

//  Cập nhật combo
export const updateCombo = async (comboId, values) => {
  try {
    const res = await instanceAPI.patch(
      `/combos/${comboId}/updateCombo`,
      values
    );
    revalidatePath("/admin/combo");
    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

export const uploadCombo = async (comboId, file) => {
  try {
    const formData = new FormData();
    formData.append("image", file); 

    const res = await instanceAPI.patch(
      `/combos/${comboId}/uploadComboImage`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};
//  Bật / tắt trạng thái combo (isActive)
export const toggleComboActive = async (comboId) => {
  try {
    const res = await instanceAPI.patch(
      `/combos/${comboId}/toggleActive`
    );

    // refresh lại trang admin combo
    revalidatePath("/admin/combo");

    return successResponse(res);
  } catch (error) {
    return errorResponse(error);
  }
};

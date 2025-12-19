"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Plus, CheckCircle, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { NavPagination } from "@/components/nav-pagination";
import { SearchBar } from "@/components/search-bar";

import CreateCouponForm from "./create-coupon-form";
import EditCouponForm from "./edit-coupon-form";
import FilterUsable from "./filter-usable";
import FilterActive from "./filter-active";
import { toggleActiveCoupon } from "@/actions/coupon-action";

const truncateText = (text, maxLength = 25) =>
  !text ? "—" : text.length > maxLength ? text.slice(0, maxLength) + "..." : text;

export default function CouponTable({ coupons = [], totalPage = 0, query, usable }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  const [creating, setCreating] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const handleRefresh = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page);
    router.replace(`/admin/coupon?${params.toString()}`);
  };

  const handleToggle = async (couponId, isActive) => {
    try {
      await toggleActiveCoupon(couponId);
      handleRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Tính trạng thái expired dựa trên startDate/endDate
  const renderStatus = (coupon) => {
    const now = new Date();
    const startDate = new Date(coupon.startDate);
    const endDate = new Date(coupon.endDate);
    const expired = endDate < now || startDate > now;

    return (
      <span
        className={`px-2 py-1 rounded text-white font-semibold ${
          expired ? "bg-red-600" : "bg-green-600"
        }`}
      >
        {expired ? <XCircle className="inline w-3 h-3 mr-1" /> : <CheckCircle className="inline w-3 h-3 mr-1" />}
        {expired ? "Hết hạn" : "Còn hạn"}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-gray-900/60 rounded-xl">
        <SearchBar placeholder="Tìm theo mã coupon..." isPagination pageCursor="1" className="w-full sm:w-[350px]" />
        <FilterUsable initialUsable={usable} />
          <FilterActive initialActive={searchParams.get("isActive") || "true"} /> {/* filter mới */}

        <Button variant="green" onClick={() => setCreating(true)} className="flex items-center gap-1 whitespace-nowrap">
          <Plus className="w-4 h-4" /> Thêm Coupon
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
        <table className="min-w-full divide-y divide-gray-700 text-gray-200">
          <thead className="bg-gray-900/70 text-xs uppercase">
            <tr>
              <th className="px-6 py-3 text-left font-semibold min-w-[120px]">Mã Coupon</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[120px]">Loại</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[100px]">Giá trị</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[100px]">Hóa đơn tối thiểu</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[100px]">Giảm tối đa</th>
              <th className="px-6 py-3 text-left font-semibold min-w-[200px]">Hạn</th>
              <th className="px-6 py-3 text-center font-semibold min-w-[120px]">Trạng thái</th>
              <th className="px-6 py-3 text-center font-semibold w-[150px]">Hành động</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700">
            {coupons.length > 0 ? (
              coupons.map((c) => (
                <tr key={c.couponId} className="hover:bg-gray-700/50">
                  <td className="px-6 py-3">{truncateText(c.code)}</td>
                  <td className="px-6 py-3">{c.discountType}</td>
                  <td className="px-6 py-3">{c.value}</td>
                  <td className="px-6 py-3">{c.minPrice || "—"}</td>
                  <td className="px-6 py-3">{c.maxDiscount || "—"}</td>
                  <td className="px-6 py-3">
                    {new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3 text-center">{renderStatus(c)}</td>
                  <td className="px-6 py-3 flex justify-center gap-2">
                    <Button size="sm" variant="yellow" onClick={() => setEditingCoupon(c)}>
                      <Edit className="w-4 h-4 mr-1" /> Sửa
                    </Button>
                    <Button
                      size="sm"
                      variant={c.isActive ? "destructive" : "default"}
                      onClick={() => handleToggle(c.couponId, c.isActive)}
                    >
                      {c.isActive ? "Vô hiệu hóa" : "Kích hoạt"}
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center text-gray-500 py-10 italic">
                  Không có coupon nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className="flex justify-center pt-4">
          <NavPagination
            totalPage={totalPage}
            onPageChange={(p) => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("page", p);
              router.replace(`/admin/coupon?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/* Modal tạo coupon */}
      {creating && <CreateCouponForm onClose={() => setCreating(false)} onSaved={handleRefresh} />}

      {/* Modal edit coupon */}
      {editingCoupon && <EditCouponForm coupon={editingCoupon} onClose={() => setEditingCoupon(null)} onSaved={handleRefresh} />}
    </div>
  );
}

import { getAllCoupons } from "@/actions/coupon-action";
import CouponTable from "./_components/coupon-table";

export default async function CouponManagementPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.query || "";
  const usable = params?.usable;     // true/false
  const isActive = params?.isActive; // true/false

  const res = await getAllCoupons({ search: query, page, usable, isActive });
  const coupons = res?.data || [];
  const totalPage = res?.totalPage || 0;

  return (
    <>
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-2xl font-bold">Quản lý mã giảm giá</h1>
      </header>

      <CouponTable 
        coupons={coupons} 
        totalPage={totalPage} 
        query={query} 
        usable={usable} 
        isActive={isActive} // truyền xuống bảng 
      />
    </>
  );
}

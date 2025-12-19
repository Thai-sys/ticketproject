import { getSeatPrices, getSeatTypes } from "@/actions/seat-action";
import SeatPriceTable from "./_components/seatPrice-table";

export default async function SeatPricesPage({ searchParams }) {
  const param = await searchParams;
  const page = Number(param.page) || 1;
  const seatType = param.seatType || "";

  // Gọi API server-side
  const [pricesRes, typesRes] = await Promise.all([
    getSeatPrices({ page, seatType }),
    getSeatTypes(),
  ]);

  const pricesData = pricesRes?.data || { prices: [], totalPage: 1 };
  const seatTypes = typesRes?.data || [];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Quản lý giá vé</h1>

      {/* Không còn filter seatType, vì đã chuyển vào TABLE */}
      
      <SeatPriceTable
        data={pricesData.prices}
        totalPage={pricesData.totalPage}
        seatTypes={seatTypes}
      />
    </div>
  );
}


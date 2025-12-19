"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import FilterMonthYear from "./filter-monthYear";
import { FilterCinemaName } from "./filter-cinema-name";
import { getRevenueReport } from "@/actions/report-action";
import jsPDF from "jspdf";

// Hàm bỏ dấu tiếng Việt (dùng cho PDF)
const removeVietnameseTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};

export default function ReportRevenue({ data: initialData }) {
  const [data, setData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const [filterParams, setFilterParams] = useState({ groupBy: "month" });
  const [cinemaName, setCinemaName] = useState("");

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await getRevenueReport({ ...filterParams, cinemaName });
      setData(res.data || {});
    } catch (err) {
      console.error("Loi khi lay bao cao doanh thu:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = ({ groupBy, from, to }) => {
    setFilterParams({ groupBy, from, to });
  };

  const handleCinemaChange = (name) => {
    setCinemaName(name);
  };

  const chartData = data.chartData || [];
  const topMovies = data.topMovies || [];
  const topCinemas = data.topCinemas || [];
  const allMoviesRevenue = data.allMoviesRevenue || [];
  const total = data.totalRevenue || 0;

  const COLORS = ["#6366f1", "#22c55e", "#f97316", "#ec4899", "#0ea5e9", "#a855f7"];

  // Xử lý xuất PDF
 const handleExportPdf = () => {
  if (!allMoviesRevenue || allMoviesRevenue.length === 0) return;
  setGeneratingPdf(true);

  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.text(removeVietnameseTones("BANG DOANH THU TAT CA PHIM"), 10, 20);

  let y = 30;

  // In điều kiện lọc
  doc.setFontSize(12);
  if (filterParams.from) doc.text(`Tu ngay: ${new Date(filterParams.from).toLocaleDateString("vi-VN")}`, 10, y);
  if (filterParams.to) doc.text(`Den ngay: ${new Date(filterParams.to).toLocaleDateString("vi-VN")}`, 80, y);
  if (cinemaName) doc.text(`Rap: ${removeVietnameseTones(cinemaName)}`, 150, y);
  y += 10;

  // Header bảng
doc.setFontSize(12);

const headerTenPhim = doc.splitTextToSize("Ten phim", 50);
doc.text("STT", 10, y);
doc.text(headerTenPhim, 30, y);
doc.text("Doanh thu ve (VND)", 120, y, { align: "right" });       // dãn ra 110
doc.text("Doanh thu bap nuoc (VND)",175, y, { align: "right" }); // dãn ra 155
doc.text("Tong doanh thu (VND)", 220, y, { align: "right" });     // giữ 200 hoặc tăng lên 210 nếu muốn
y += 6 * headerTenPhim.length;

// Dữ liệu từng dòng
allMoviesRevenue.forEach((movie, index) => {
  doc.text(`${index + 1}`, 10, y);

  const movieNameLines = doc.splitTextToSize(removeVietnameseTones(movie.name), 50);
  doc.text(movieNameLines, 30, y);

  doc.text((movie.ticketRevenue || 0).toLocaleString(), 110, y, { align: "right" });
  doc.text((movie.comboRevenue || 0).toLocaleString(), 155, y, { align: "right" });
  doc.text((movie.totalRevenue || 0).toLocaleString(), 200, y, { align: "right" });

  y += movieNameLines.length * 6;

  if (y > 180) {
    doc.addPage();
    y = 20;
  }
});


  doc.save("Bao_cao_doanh_thu.pdf");
  setGeneratingPdf(false);
};


  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="h-12"><FilterMonthYear onFilterChange={handleFilterChange} /></div>
        <div className="h-12"><FilterCinemaName value={cinemaName} onChange={handleCinemaChange} /></div>
        <Button onClick={fetchReport}>Lọc</Button>
        {allMoviesRevenue.length > 0 && (
          <Button onClick={handleExportPdf} disabled={generatingPdf}>
            {generatingPdf ? "Đang xuất PDF..." : "Xuất PDF"}
          </Button>
        )}
      </div>

      {loading && (
        <Card className="p-6">
          <p className="text-center text-muted-foreground">Dang tai du lieu...</p>
        </Card>
      )}

      {/* Tong doanh thu */}
      <Card>
        <CardHeader><CardTitle>Tổng doanh thu</CardTitle></CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold text-primary">{total.toLocaleString("vi-VN")} ₫</p>
        </CardContent>
      </Card>

      {/* Biểu đồ doanh thu theo thời gian */}
      <Card>
        <CardHeader><CardTitle>Doanh thu theo thời gian</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 80, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} width={90} />
              <Tooltip formatter={(v) => [`${v.toLocaleString()} ₫`, "Doanh thu"]} />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} name="Doanh thu" animationDuration={700} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top phim & Top rạp */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Top phim doanh thu cao nhất</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={topMovies}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) => `${name.length > 10 ? name.slice(0, 10) + "…" : name} (${(percent*100).toFixed(0)}%)`}
                >
                  {topMovies.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v.toLocaleString()} ₫`, "Doanh thu"]} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top rạp doanh thu cao nhất</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={topCinemas}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) => `${name} (${(percent*100).toFixed(0)}%)`}
                >
                  {topCinemas.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v.toLocaleString()} ₫`, "Doanh thu"]} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Table tất cả phim */}
      {allMoviesRevenue.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Doanh thu tất cả phim</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">STT</th>
                    <th className="p-2">Tên phim</th>
                    <th className="p-2">Doanh thu vé (₫)</th>
                    <th className="p-2">Doanh thu bắp nước (₫)</th>
                    <th className="p-2">Tổng doanh thu (₫)</th>
                  </tr>
                </thead>
                <tbody>
                  {allMoviesRevenue.map((movie, index) => (
                    <tr key={movie.name} className="border-b hover:bg-gray-500">
                      <td className="p-2">{index + 1}</td>
                      <td className="p-2">{movie.name}</td>
                      <td className="p-2">{(movie.ticketRevenue || 0).toLocaleString("vi-VN")}</td>
                      <td className="p-2">{(movie.comboRevenue || 0).toLocaleString("vi-VN")}</td>
                      <td className="p-2 font-semibold">{(movie.totalRevenue || 0).toLocaleString("vi-VN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

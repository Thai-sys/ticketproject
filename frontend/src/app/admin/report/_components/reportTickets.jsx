"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
import { getTicketReport } from "@/actions/report-action";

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

export default function ReportTickets({ data: initialData }) {
  const [data, setData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const [filterParams, setFilterParams] = useState({ groupBy: "month" });
  const [cinemaName, setCinemaName] = useState("");

  const COLORS = [
    "#6366f1",
    "#22c55e",
    "#f97316",
    "#ec4899",
    "#0ea5e9",
    "#a855f7",
  ];

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await getTicketReport({ ...filterParams, cinemaName });
      setData(res.data || {});
    } catch (err) {
      console.error("Lỗi khi lấy báo cáo vé:", err);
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
  const detailByMovie = data.detailByMovie || [];
  const total = data.totalTicketsSold || 0;

  // Hàm xuất PDF báo cáo tương tự mẫu bạn đã cung cấp
  const handleExportPdf = () => {
    if (!detailByMovie || detailByMovie.length === 0) return;
    setGeneratingPdf(true);

    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(16);
    doc.text(removeVietnameseTones("THONG KE VE BAN"), 10, 20);

    let y = 30;

    // In điều kiện lọc
    doc.setFontSize(12);
    if (filterParams.from)
      doc.text(
        `Tu ngay: ${new Date(filterParams.from).toLocaleDateString("vi-VN")}`,
        10,
        y
      );
    if (filterParams.to)
      doc.text(
        `Den ngay: ${new Date(filterParams.to).toLocaleDateString("vi-VN")}`,
        80,
        y
      );
    if (cinemaName)
      doc.text(`Rap: ${removeVietnameseTones(cinemaName)}`, 150, y);
    y += 10;

    // Header bảng
    doc.setFontSize(12);

    const headerTenPhim = doc.splitTextToSize("Ten phim", 50);
    doc.text("STT", 10, y);
    doc.text(headerTenPhim, 30, y);
    doc.text("So ve ban", 120, y, { align: "right" });
    y += 6 * headerTenPhim.length;

    // Dữ liệu từng dòng
    detailByMovie.forEach((item, index) => {
      doc.text(`${index + 1}`, 10, y);

      const movieNameLines = doc.splitTextToSize(
        removeVietnameseTones(item.movie),
        50
      );
      doc.text(movieNameLines, 30, y);

      doc.text(item.ticketsSold.toLocaleString(), 120, y, { align: "right" });

      y += movieNameLines.length * 6;

      if (y > 180) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save("Bao_cao_ve_ban.pdf");
    setGeneratingPdf(false);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="h-12">
          <FilterMonthYear onFilterChange={handleFilterChange} />
        </div>
        <div className="h-12">
          <FilterCinemaName value={cinemaName} onChange={handleCinemaChange} />
        </div>
        <Button onClick={fetchReport}>Lọc</Button>
        {detailByMovie.length > 0 && (
          <Button onClick={handleExportPdf} disabled={generatingPdf}>
            {generatingPdf ? "Đang xuất PDF..." : "Xuất PDF"}
          </Button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <Card className="p-6">
          <p className="text-center text-muted-foreground">Đang tải dữ liệu...</p>
        </Card>
      )}

      {!loading && (
        <>
          {/* Tổng số vé bán */}
          <Card>
            <CardHeader>
              <CardTitle>Tổng số vé bán</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-primary">
                {total.toLocaleString("vi-VN")} vé
              </p>
            </CardContent>
          </Card>

          {/* Biểu đồ số vé bán theo thời gian */}
          <Card>
            <CardHeader>
              <CardTitle>Số vé bán theo thời gian</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 80, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="label" />
                    <YAxis allowDecimals={false} width={90} />
                    <Tooltip
                      formatter={(v) => [`${v.toLocaleString()} vé`, "Số vé bán"]}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#6366f1"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      name="Số vé bán"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">Không có dữ liệu</p>
              )}
            </CardContent>
          </Card>

          {/* Grid top phim & top rạp */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top phim */}
            <Card>
              <CardHeader>
                <CardTitle>Top phim bán nhiều vé nhất</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                {topMovies.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={topMovies}
                        dataKey="ticketsSold"
                        nameKey="movie"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ movie, percent }) =>
                          `${movie} (${(percent * 100).toFixed(0)}%)`
                        }
                      >
                        {topMovies.map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) => [`${v.toLocaleString()} vé`, "Số vé bán"]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground">Không có dữ liệu</p>
                )}
              </CardContent>
            </Card>

            {/* Top rạp */}
            <Card>
              <CardHeader>
                <CardTitle>Top rạp có vé bán cao nhất</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                {topCinemas.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={topCinemas}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, percent }) =>
                          `${name} (${(percent * 100).toFixed(0)}%)`
                        }
                      >
                        {topCinemas.map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) => [`${v.toLocaleString()} vé`, "Số vé bán"]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground">Không có dữ liệu</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Bảng chi tiết theo phim */}
          <Card>
            <CardHeader>
              <CardTitle>Bảng dữ liệu chi tiết vé</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div className="w-full md:w-1/2">
                <Table className="table-auto">
                  <TableHeader className="text-sm">
                    <TableRow className="h-8">
                      <TableHead className="text-left px-2 py-1">Tên phim</TableHead>
                      <TableHead className="text-right px-2 py-1">Số vé bán</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-sm">
                    {detailByMovie.map((item, index) => (
                      <TableRow key={index} className="h-8">
                        <TableCell className="text-left px-2 py-1">{item.movie}</TableCell>
                        <TableCell className="text-right px-2 py-1">
                          {item.ticketsSold.toLocaleString("vi-VN")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

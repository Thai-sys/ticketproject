"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  PieChart,
  LineChart,
  XAxis,
  YAxis,
  Line,
  CartesianGrid,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import FilterMonthYear from "./filter-monthYear";
import { FilterCinemaName } from "./filter-cinema-name";
import { getCustomerReport } from "@/actions/report-action";

import jsPDF from "jspdf";

const removeVietnameseTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};

export default function ReportCustomers({ data: initialData }) {
  const [data, setData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const [filterParams, setFilterParams] = useState({ groupBy: "month" });
  const [cinemaName, setCinemaName] = useState("");

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await getCustomerReport({ ...filterParams, cinemaName });
      setData(res.data || {});
    } catch (err) {
      console.error("Lỗi khi lấy báo cáo khách hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = ({ groupBy, from, to }) =>
    setFilterParams({ groupBy, from, to });
  const handleCinemaChange = (name) => setCinemaName(name);

  const totalCustomers = data.totalCustomers || 0;
  const topCustomers = data.topCustomers || [];
  const topCinemas = data.topCinemas || [];
  const chartData = data.chartData || [];

  const top5Customers = topCustomers.slice(0, 5);

  const COLORS = [
    "#6366f1",
    "#22c55e",
    "#f97316",
    "#ec4899",
    "#0ea5e9",
    "#a855f7",
  ];

  // Hàm xuất PDF tương tự báo cáo vé, định dạng bảng chi tiết khách hàng
  const handleExportPdf = () => {
    if (!topCustomers || topCustomers.length === 0) return;
    setGeneratingPdf(true);

    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(16);
    doc.text(removeVietnameseTones("BANG THONG KE KHACH HANG"), 10, 20);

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
    if (cinemaName) doc.text(`Rap: ${removeVietnameseTones(cinemaName)}`, 150, y);
    y += 10;

    // Header bảng
    doc.setFontSize(12);

    doc.text("STT", 10, y);
    doc.text("Khach hang", 25, y);
    doc.text("Email", 80, y);
    doc.text("So lan dat ve", 150, y, { align: "right" });
    doc.text("Tong chi tieu (VND)", 200, y, { align: "right" });
    y += 7;

    // Dữ liệu từng dòng
    topCustomers.forEach((c, i) => {
      const customerNameLines = doc.splitTextToSize(
        removeVietnameseTones(c.customer),
        50
      );
      const emailLines = doc.splitTextToSize(c.email || "-", 40);

      const maxLines = Math.max(customerNameLines.length, emailLines.length);
      // Nếu quá dài xuống trang mới
      if (y + maxLines * 6 > 180) {
        doc.addPage();
        y = 20;
      }

      doc.text(`${i + 1}`, 10, y);

      doc.text(customerNameLines, 25, y);
      doc.text(emailLines, 80, y);

      doc.text(c.totalBookings.toString(), 130, y, { align: "right" });
      doc.text(
        c.totalSpent.toLocaleString("vi-VN"),
        180,
        y,
        { align: "right" }
      );

      y += maxLines * 6;
    });

    doc.save("Bao_cao_khach_hang.pdf");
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
        {topCustomers.length > 0 && (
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
          {/* Tổng khách hàng */}
          <Card>
            <CardHeader>
              <CardTitle>Tổng số khách hàng</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-primary">
                {totalCustomers.toLocaleString("vi-VN")} khách hàng
              </p>
            </CardContent>
          </Card>

          {/* Biểu đồ lượng khách theo thời gian */}
          <Card>
            <CardHeader>
              <CardTitle>Lượng khách mua vé theo thời gian</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="label" />
                    <YAxis allowDecimals={false} />
                    <Tooltip formatter={(v) => [`${v} khách`, "Khách"]} />
                    <Legend />
                    <Line
                      type="monotone"
                      name="Lượng khách hàng"
                      dataKey="uniqueCustomers"
                      stroke="#6366f1"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground">Không có dữ liệu</p>
              )}
            </CardContent>
          </Card>

          {/* PieCharts Top khách & Top rạp */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top khách hàng chi tiêu cao nhất</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                {top5Customers.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={top5Customers}
                        dataKey="totalSpent"
                        nameKey="customer"
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        label={({ name, percent }) =>
                          `${name} (${(percent * 100).toFixed(0)}%)`
                        }
                      >
                        {top5Customers.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={COLORS[idx % COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) =>
                          v.toLocaleString("vi-VN", {
                            style: "currency",
                            currency: "VND",
                            maximumFractionDigits: 0,
                          })
                        }
                      />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground">Không có dữ liệu</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top rạp có lượng khách mua vé cao nhất</CardTitle>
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
                        {topCinemas.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={COLORS[idx % COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v.toLocaleString()} khách`, "Khách"]} />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground">Không có dữ liệu</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Bảng chi tiết khách hàng */}
          <Card>
            <CardHeader>
              <CardTitle>Bảng thống kê chi tiết</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-left">Khách hàng</TableHead>
                    <TableHead className="text-left">Email</TableHead>
                    <TableHead className="text-left">Số lần đặt vé</TableHead>
                    <TableHead className="text-right">Tổng chi tiêu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topCustomers.map((c, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-left">{c.customer}</TableCell>
                      <TableCell className="text-left">{c.email || "-"}</TableCell>
                      <TableCell className="text-left">{c.totalBookings}</TableCell>
                      <TableCell className="text-right">
                        {c.totalSpent.toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

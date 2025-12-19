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
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import FilterMonthYear from "./filter-monthYear";
import { FilterCinemaName } from "./filter-cinema-name";
import { getReviewReport } from "@/actions/report-action";

export default function ReportReviews({ data: initialData }) {
  const [data, setData] = useState(initialData || {});
  const [loading, setLoading] = useState(false);

  // Filter state
  const [filterParams, setFilterParams] = useState({ groupBy: "day" });
  const [cinemaName, setCinemaName] = useState("");

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await getReviewReport({ ...filterParams, cinemaName });
      setData(res.data || {});
    } catch (err) {
      console.error("Lỗi khi lấy báo cáo đánh giá:", err);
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

  const totalReviews = data.totalReviews || 0;
  const topMovies = data.topMovies || [];

  const COLORS = ["#6366f1", "#22c55e", "#f97316", "#ec4899", "#0ea5e9", "#a855f7"];

  if (loading)
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Đang tải dữ liệu...</p>
      </Card>
    );

  return (
    <div className="space-y-6">
      {/* Bộ lọc */}
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="h-12">
          <FilterMonthYear onFilterChange={handleFilterChange} />
        </div>
        <div className="h-12">
          <FilterCinemaName value={cinemaName} onChange={handleCinemaChange} />
        </div>
          <Button onClick={fetchReport} className="">Lọc</Button>
      </div>

      {topMovies.length === 0 && (
        <Card className="p-6">
          <p className="text-center text-muted-foreground">
            Không có dữ liệu đánh giá trong khoảng thời gian này.
          </p>
        </Card>
      )}

      {/* Tổng số đánh giá */}
      {topMovies.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Tổng số đánh giá</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-primary">
                {totalReviews.toLocaleString("vi-VN")} đánh giá
              </p>
            </CardContent>
          </Card>

          {/* Biểu đồ Pie */}
          <Card>
            <CardHeader>
              <CardTitle>Top phim theo điểm trung bình</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={topMovies}
                    dataKey="averageRating"
                    nameKey="movie"
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                    label={({ movie, percent }) =>
                      `${movie} (${(percent * 100).toFixed(0)}%)`
                    }
                    animationDuration={800}
                  >
                    {topMovies.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="#fff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => v.toFixed(1)} />
                  <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bảng chi tiết */}
          <Card>
            <CardHeader>
              <CardTitle>Bảng thống kê chi tiết</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phim</TableHead>
                    <TableHead className="text-right">Số lượt đánh giá</TableHead>
                    <TableHead className="text-right">Điểm trung bình</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topMovies.map((m, i) => (
                    <TableRow key={i}>
                      <TableCell>{m.movie}</TableCell>
                      <TableCell className="text-right">{m.totalReviews}</TableCell>
                      <TableCell className="text-right">{m.averageRating.toFixed(1)}</TableCell>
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

"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Users,
  Ticket,
  DollarSign,
  XCircle,
  Star,
} from "lucide-react";

import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  BarChart,
  Bar,
} from "recharts";

export default function DashboardInformation({ data }) {
  if (!data) return null;

  // Dùng giá trị mặc định nếu undefined
  const totalRevenue = data.totalRevenueThisMonth || 0;
  const totalTickets = data.totalTicketsThisMonth || 0;
  const totalCustomers = data.totalCustomersThisMonth || 0;
  const cancelRequests = data.cancelRequests || 0;
  const totalReviews = data.totalReviewsThisMonth || 0;

  const items = [
    {
      title: "Khách đặt vé trong tháng",
      value: totalCustomers,
      // icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Vé bán trong tháng",
      value: totalTickets,
      icon: Ticket,
      color: "text-green-500",
    },
    {
      title: "Doanh thu trong tháng",
      value: `${totalRevenue.toLocaleString("vi-VN")} ₫`,
      // icon: DollarSign,
      color: "text-yellow-500",
    },
    {
      title: "Yêu cầu hủy vé",
      value: cancelRequests,
      // icon: XCircle,
      color: "text-red-500",
    },
    {
      title: "Đánh giá mới",
      value: totalReviews,
      // icon: Star,
      color: "text-purple-500",
    },
  ];

  return (
    <div className="space-y-8">
    
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6">
        {items.map((item, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
              {/* <item.icon className={`w-5 h-5 ${item.color}`} /> */}
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{item.value}</p>
              <p className="text-xs text-muted-foreground">
                Tháng {data.month || ""}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Doanh thu theo ngày */}
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu theo ngày</CardTitle>
          </CardHeader>
          <CardContent>
            {data.revenueByDay?.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.revenueByDay}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip
                    formatter={(v) => [`${v.toLocaleString("vi-VN")} ₫`, "Doanh thu"]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    name="Doanh thu"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground">Không có dữ liệu</p>
            )}
          </CardContent>
        </Card>

        {/* Vé bán theo ngày */}
        <Card>
          <CardHeader>
            <CardTitle>Vé bán theo ngày</CardTitle>
          </CardHeader>
          <CardContent>
            {data.ticketsByDay?.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.ticketsByDay}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Số vé bán" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground">Không có dữ liệu</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

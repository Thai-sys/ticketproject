"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  getRevenueReport,
  getTicketReport,
  getCustomerReport,
  getReviewReport, 
} from "@/actions/report-action";

import ReportRevenue from "./_components/reportRevenue";
import ReportTickets from "./_components/reportTickets";
import ReportCustomers from "./_components/reportCustomer";
// import ReportReviews from "./_components/reportReviews"; 

export default function ReportPage() {
  const [loading, setLoading] = useState(true);
  const [revenueReport, setRevenueReport] = useState({});
  const [ticketsReport, setTicketsReport] = useState({});
  const [customersReport, setCustomersReport] = useState({});
  const [reviewsReport, setReviewsReport] = useState({}); 

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const [rev, tick, cust, revw] = await Promise.all([
          getRevenueReport({ groupBy: "month" }),
          getTicketReport({ groupBy: "month" }),
          getCustomerReport({ topN: 10 }),
          // getReviewReport({ groupBy: "month" }), 
        ]);

        setRevenueReport(rev.data || {});
        setTicketsReport(tick.data || {});
        setCustomersReport(cust.data || {});
        // setReviewsReport(revw.data || {}); 
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading)
    return (
      <div className="flex h-[80vh] items-center justify-center">
        {/* <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> */}
        
      </div>
    );

  return (
    <div className="space-y-8 p-6">
      <h1 className="text-2xl font-bold">Báo cáo thống kê</h1>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">Doanh thu</TabsTrigger>
          <TabsTrigger value="tickets">Vé bán</TabsTrigger>
          <TabsTrigger value="customers">Khách hàng</TabsTrigger>
          {/* <TabsTrigger value="reviews">Đánh giá</TabsTrigger>  */}
        </TabsList>

        <TabsContent value="revenue">
          <ReportRevenue data={revenueReport} />
        </TabsContent>

        <TabsContent value="tickets">
          <ReportTickets data={ticketsReport} />
        </TabsContent>

        <TabsContent value="customers">
          <ReportCustomers data={customersReport} />
        </TabsContent>

        {/* <TabsContent value="reviews">
          <ReportReviews data={reviewsReport} /> 
        </TabsContent> */}
      </Tabs>
    </div>
  );
}

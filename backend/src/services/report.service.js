const prisma = require("../libs/prisma");
const moment = require("moment");

// Ép kiểu số an toàn
const toNumber = (val) =>
  val ? parseFloat(val.toString ? val.toString() : val) : 0;

const reportsService = {
  getRevenueReport: async (from, to, groupBy = "month", cinemaName = "") => {
    const moment = require("moment");

    // Chuyển from/to sang đầu/ngày và cuối/ngày local
    const fromDate = from
      ? moment(from).local().startOf("day").toDate()
      : undefined;
    const toDate = to ? moment(to).local().endOf("day").toDate() : undefined;

    // Lấy tất cả booking theo khoảng ngày
    const bookings = await prisma.booking.findMany({
      where: {
        payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        ...(fromDate || toDate
          ? { showtime: { showDate: { gte: fromDate, lte: toDate } } }
          : {}),
      },
      include: {
        showtime: {
          include: {
            movie: { select: { title: true } },
            room: { include: { cinema: { select: { name: true } } } },
          },
        },
        comboOrders: true, // tính doanh thu combo
      },
    });

    // Lọc theo cinema nếu có
    const filteredBookings = cinemaName
      ? bookings.filter((b) => b.showtime?.room?.cinema?.name === cinemaName)
      : bookings;

    const revenueByTime = {};
    const ticketRevenueByMovie = {};
    const comboRevenueByMovie = {};
    const topCinemas = {};

    filteredBookings.forEach((b) => {
      const date = moment(b.showtime.showDate);
      const label =
        groupBy === "day"
          ? date.format("DD/MM/YYYY")
          : groupBy === "year"
          ? date.format("YYYY")
          : date.format("MM/YYYY");

      const ticketAmount = Number(b.totalAmount || 0); // tổng tiền vé
      const comboAmount = b.comboOrders.reduce(
        (sum, c) => sum + Number(c.total || 0),
        0
      ); // tổng combo

      // Doanh thu tổng theo thời gian
      revenueByTime[label] =
        (revenueByTime[label] || 0) + ticketAmount + comboAmount;

      // Doanh thu vé theo phim
      const movie = b.showtime?.movie?.title || "Không xác định";
      ticketRevenueByMovie[movie] =
        (ticketRevenueByMovie[movie] || 0) + ticketAmount;

      // Doanh thu combo theo phim
      comboRevenueByMovie[movie] =
        (comboRevenueByMovie[movie] || 0) + comboAmount;

      // Doanh thu theo rạp
      const cinema = b.showtime?.room?.cinema?.name || "Không xác định";
      topCinemas[cinema] =
        (topCinemas[cinema] || 0) + ticketAmount + comboAmount;
    });

    // Chuyển revenueByTime thành chartData
    const chartData = Object.entries(revenueByTime)
      .map(([label, value]) => ({ label, value: parseFloat(value.toFixed(2)) }))
      .sort((a, b) =>
        moment(a.label, groupBy === "day" ? "DD/MM/YYYY" : "MM/YYYY").diff(
          moment(b.label, groupBy === "day" ? "DD/MM/YYYY" : "MM/YYYY")
        )
      );

    const totalRevenue = chartData.reduce((sum, i) => sum + i.value, 0);

    // Xử lý topCinemas
    const topCinemasArray = Object.entries(topCinemas).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
    }));
    const finalTopCinemas = cinemaName
      ? topCinemasArray.filter((c) => c.name === cinemaName)
      : topCinemasArray.sort((a, b) => b.value - a.value).slice(0, 5);

    return {
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      chartData,
      topMovies: Object.entries(ticketRevenueByMovie)
        .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
      allMoviesRevenue: Object.entries(ticketRevenueByMovie)
        .map(([name, value]) => ({
          name,
          ticketRevenue: parseFloat(value.toFixed(2)),
          comboRevenue: parseFloat(comboRevenueByMovie[name]?.toFixed(2) || 0),
          totalRevenue: parseFloat(
            ((value || 0) + (comboRevenueByMovie[name] || 0)).toFixed(2)
          ),
        }))
        .sort((a, b) => b.totalRevenue - a.totalRevenue),
      topCinemas: finalTopCinemas,
    };
  },
 getTicketReport: async (from, to, groupBy = "day", cinemaName = "") => {
  const showDateFilter = {};
  if (from) showDateFilter.gte = from;
  if (to) showDateFilter.lte = to;

  // 1. Lấy bookedSeat hợp lệ
  const bookedSeats = await prisma.bookedSeat.findMany({
    where: {
      booking: {
        payment: {
          status: { in: ["SUCCESS", "PRINTED"] },
        },
        ...(Object.keys(showDateFilter).length
          ? { showtime: { showDate: showDateFilter } }
          : {}),
      },
    },
    include: {
      booking: {
        select: {
          showtime: {
            select: {
              showDate: true,
              movie: { select: { title: true } },
              room: {
                select: {
                  cinema: { select: { name: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  // 2. Lọc theo rạp nếu có
  const filteredSeats = cinemaName
    ? bookedSeats.filter(
        (s) => s.booking.showtime?.room?.cinema?.name === cinemaName
      )
    : bookedSeats;

  const ticketsByTime = {};
  const ticketsByMovie = {};
  const ticketsByCinema = {};

  for (const seat of filteredSeats) {
    const showtime = seat.booking.showtime;
    if (!showtime) continue;

    const date = moment(showtime.showDate);
    const label =
      groupBy === "day"
        ? date.format("DD/MM/YYYY")
        : groupBy === "year"
        ? date.format("YYYY")
        : date.format("MM/YYYY");

    ticketsByTime[label] = (ticketsByTime[label] || 0) + 1;

    const movie = showtime.movie?.title || "Không xác định";
    ticketsByMovie[movie] = (ticketsByMovie[movie] || 0) + 1;

    const cinema = showtime.room?.cinema?.name || "Không xác định";
    ticketsByCinema[cinema] = (ticketsByCinema[cinema] || 0) + 1;
  }

  // Chart
  const chartData = Object.entries(ticketsByTime)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) =>
      moment(a.label, "DD/MM/YYYY").diff(moment(b.label, "DD/MM/YYYY"))
    );
  
  const detailByMovie = Object.entries(ticketsByMovie)
    .map(([movie, ticketsSold]) => ({
      movie,
      ticketsSold,
    }))
    .sort((a, b) => b.ticketsSold - a.ticketsSold);

  return {
    totalTicketsSold: filteredSeats.length,
    chartData,
    topMovies: detailByMovie.slice(0, 5),
    topCinemas: Object.entries(ticketsByCinema)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5),
    detailByMovie, //  bảng chi tiết
  };
},


 getCustomerReport: async (from, to, groupBy = "day", cinemaName = "") => {
  const fromDate = from ? moment(from).startOf("day").toDate() : undefined;
  const toDate = to ? moment(to).endOf("day").toDate() : undefined;

  // 1. Lấy tất cả booking theo khoảng ngày, include đủ quan hệ
  const bookingsAll = await prisma.booking.findMany({
    where: {
      payment: {
        status: { in: ["SUCCESS", "PRINTED"] },
      },
      ...(fromDate || toDate
        ? { showtime: { showDate: { gte: fromDate, lte: toDate } } }
        : {}),
    },
    include: {
      user: { select: { id: true, fullName: true, username: true, email: true } },
      showtime: {
        include: {
          room: { include: { cinema: { select: { name: true } } } },
        },
      },
    },
  });

  // 2. Filter theo cinemaName nếu có
  const bookings = cinemaName
    ? bookingsAll.filter((b) => {
        const name = b.showtime?.room?.cinema?.name;
        return (
          name &&
          name.toLowerCase().trim() === cinemaName.toLowerCase().trim()
        );
      })
    : bookingsAll;

  // 3. Khởi tạo map
  const chartMap = new Map();    // label => Set<userId>
  const customerMap = new Map(); // userId => thống kê
  const cinemaMap = new Map();   // cinema => Set<userId>

  bookings.forEach((b) => {
    const userId = b.user?.id;
    const cinema = b.showtime?.room?.cinema?.name || "Không xác định";

    // Khách hàng
    if (userId) {
      const name = b.user?.fullName || b.user?.username || `User #${userId}`;
      if (!customerMap.has(userId)) {
        customerMap.set(userId, {
          userId,
          customer: name,
          email: b.user?.email || "-",
          totalSpent: 0,
          totalBookings: 0,
        });
      }
      const c = customerMap.get(userId);
      c.totalSpent += Number(b.totalAmount || 0);
      c.totalBookings += 1;
    }

    // Top rạp theo số khách duy nhất
    if (!cinemaMap.has(cinema)) cinemaMap.set(cinema, new Set());
    if (userId) cinemaMap.get(cinema).add(userId);

    // Chart: unique khách theo thời gian
    const date = moment(b.showtime.showDate);
    const label =
      groupBy === "day"
        ? date.format("DD/MM/YYYY")
        : groupBy === "month"
        ? date.format("MM/YYYY")
        : date.format("YYYY");

    if (!chartMap.has(label)) chartMap.set(label, new Set());
    if (userId) chartMap.get(label).add(userId);
  });

  return {
    totalCustomers: customerMap.size,
    topCustomers: Array.from(customerMap.values())
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .map((c) => ({
        ...c,
        totalSpent: parseFloat(c.totalSpent.toFixed(2)),
      })),
    topCinemas: Array.from(cinemaMap.entries())
      .map(([name, usersSet]) => ({ name, value: usersSet.size }))
      .sort((a, b) => b.value - a.value),
    chartData: Array.from(chartMap.entries())
      .map(([label, users]) => ({ label, uniqueCustomers: users.size }))
      .sort((a, b) =>
        moment(
          a.label,
          groupBy === "day"
            ? "DD/MM/YYYY"
            : groupBy === "month"
            ? "MM/YYYY"
            : "YYYY"
        ).diff(
          moment(
            b.label,
            groupBy === "day"
              ? "DD/MM/YYYY"
              : groupBy === "month"
              ? "MM/YYYY"
              : "YYYY"
          )
        )
      ),
  };
},

  getReviewReport: async (from, to, groupBy = "day", cinemaName = "") => {
    const fromDate = from ? moment(from).startOf("day").toDate() : undefined;
    const toDate = to ? moment(to).endOf("day").toDate() : undefined;

    // 1. Lấy tất cả review theo khoảng ngày, include movie + showtime + cinema
    const reviewsAll = await prisma.review.findMany({
      where: {
        ...(fromDate || toDate
          ? { createdAt: { gte: fromDate, lte: toDate } }
          : {}),
      },
      include: {
        movie: {
          select: {
            title: true,
            showtimes: {
              select: {
                showDate: true,
                room: { select: { cinema: { select: { name: true } } } },
              },
            },
          },
        },
        user: { select: { id: true, fullName: true, username: true } },
      },
    });

    // 2. Filter theo cinemaName nếu có
    const reviews = cinemaName
      ? reviewsAll.filter((r) => {
          const cinemas =
            r.movie?.showtimes?.map((s) => s.room.cinema?.name) || [];
          return cinemas.some(
            (name) =>
              name &&
              name.toLowerCase().trim() === cinemaName.toLowerCase().trim()
          );
        })
      : reviewsAll;

    // 3. Thống kê top movie + chart theo thời gian
    const reviewStats = {};
    const chartMap = new Map(); // label => Set<reviewId>

    reviews.forEach((r) => {
      const movie = r.movie?.title || "Không xác định";

      // Top movie
      if (!reviewStats[movie])
        reviewStats[movie] = { totalRating: 0, count: 0 };
      reviewStats[movie].totalRating += r.rating;
      reviewStats[movie].count += 1;

      // Chart: group theo thời gian dựa vào createdAt
      const date = moment(r.createdAt);
      const label =
        groupBy === "day"
          ? date.format("DD/MM/YYYY")
          : groupBy === "month"
          ? date.format("MM/YYYY")
          : date.format("YYYY");

      if (!chartMap.has(label)) chartMap.set(label, new Set());
      chartMap.get(label).add(r.id);
    });

    const topMovies = Object.entries(reviewStats)
      .map(([movie, stat]) => ({
        movie,
        averageRating: parseFloat((stat.totalRating / stat.count).toFixed(2)),
        totalReviews: stat.count,
      }))
      .sort((a, b) => b.averageRating - a.averageRating);

    const chartData = Array.from(chartMap.entries())
      .map(([label, reviews]) => ({ label, totalReviews: reviews.size }))
      .sort((a, b) =>
        moment(
          a.label,
          groupBy === "day"
            ? "DD/MM/YYYY"
            : groupBy === "month"
            ? "MM/YYYY"
            : "YYYY"
        ).diff(
          moment(
            b.label,
            groupBy === "day"
              ? "DD/MM/YYYY"
              : groupBy === "month"
              ? "MM/YYYY"
              : "YYYY"
          )
        )
      );

    return {
      totalReviews: reviews.length,
      topMovies,
      chartData,
    };
  },

  getDashboardInformation: async () => {
    const startOfMonth = moment().startOf("month").toDate();
    const endOfMonth = moment().endOf("month").toDate();

    // Khách đặt vé trong tháng
    const customersThisMonth = await prisma.booking.findMany({
      where: {
        payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        showtime: { showDate: { gte: startOfMonth, lte: endOfMonth } },
      },
      select: { userId: true },
    });
    const uniqueCustomers = new Set(
      customersThisMonth.map((b) => b.userId).filter(Boolean)
    );

    // Tổng vé bán trong tháng
    const ticketsThisMonth = await prisma.bookedSeat.count({
      where: {
        booking: {
          payment: { status: { in: ["SUCCESS", "PRINTED"] } },
          showtime: { showDate: { gte: startOfMonth, lte: endOfMonth } },
        },
      },
    });

    //  Doanh thu VÉ
    const ticketRevenueAgg = await prisma.booking.aggregate({
      _sum: { totalAmount: true },
      where: {
        payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        showtime: { showDate: { gte: startOfMonth, lte: endOfMonth } },
      },
    });
    const ticketRevenue = Number(ticketRevenueAgg._sum.totalAmount || 0);

    //  Doanh thu COMBO
    const comboRevenueAgg = await prisma.comboOrder.aggregate({
      _sum: { total: true },
      where: {
        booking: {
          payment: { status: { in: ["SUCCESS", "PRINTED"] } },
          showtime: { showDate: { gte: startOfMonth, lte: endOfMonth } },
        },
      },
    });
    const comboRevenue = Number(comboRevenueAgg._sum.total || 0);

    // Yêu cầu hủy vé (pending)
    const cancelRequests = await prisma.cancelRequest.count({
      where: {
        status: "PENDING",
        createdAt: { gte: startOfMonth, lte: endOfMonth },
      },
    });

    //  Đánh giá trong tháng
    const reviewsThisMonth = await prisma.review.count({
      where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
    });

    // Doanh thu & vé bán theo NGÀY
    const bookings = await prisma.booking.findMany({
      where: {
        payment: { status: { in: ["SUCCESS", "PRINTED"] } },
        showtime: { showDate: { gte: startOfMonth, lte: endOfMonth } },
      },
      include: {
        comboOrders: true,
        bookedSeats: true,
        showtime: { select: { showDate: true } },
      },
    });

    const revenueMap = new Map();
    const ticketsMap = new Map();

    bookings.forEach((b) => {
      const label = moment(b.showtime.showDate).format("DD/MM");
      const ticketAmount = Number(b.totalAmount || 0);
      const comboAmount = b.comboOrders.reduce(
        (sum, c) => sum + Number(c.total || 0),
        0
      );
      const ticketsCount = b.bookedSeats.length;

      // Revenue
      revenueMap.set(
        label,
        (revenueMap.get(label) || 0) + ticketAmount + comboAmount
      );
      // Tickets sold
      ticketsMap.set(label, (ticketsMap.get(label) || 0) + ticketsCount);
    });

    const revenueByDay = Array.from(revenueMap.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => moment(a.label, "DD/MM").diff(moment(b.label, "DD/MM")));

    const ticketsByDay = Array.from(ticketsMap.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => moment(a.label, "DD/MM").diff(moment(b.label, "DD/MM")));

    return {
      month: moment().format("MM/YYYY"),

      totalCustomersThisMonth: uniqueCustomers.size,
      totalTicketsThisMonth: ticketsThisMonth,
      totalRevenueThisMonth: ticketRevenue + comboRevenue,
      ticketRevenue,
      comboRevenue,
      cancelRequests,
      totalReviewsThisMonth: reviewsThisMonth,

      revenueByDay,
      ticketsByDay,
    };
  },
};

module.exports = reportsService;

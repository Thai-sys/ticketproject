const prisma = require("../libs/prisma");
const LIMIT = 10;
const chatService = {
  getMessages: async ({ userId, guestId }) => {
    const where = {};

    if (userId) where.userId = userId;
    else if (guestId) where.guestId = guestId;

    return await prisma.chatMessage.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });
  },

  deleteOldMessages: async ({ userId, guestId }) => {
    const sevenDaysAgo = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);

    const result = await prisma.chatMessage.deleteMany({
      where: {
        AND: [
          { createdAt: { lt: sevenDaysAgo } },
          {
            OR: [
              { userId: userId || undefined },
              { guestId: guestId || undefined },
            ],
          },
        ],
      },
    });

    return result.count;
  },

  // add FAQ

  addStaticFAQ: async (question, answer) => {
    return await prisma.staticFAQ.create({
      data: {
        question, // từ tham số hàm
        answer, // từ tham số hàm
      },
    });
  },

  editStaticFAQ: async (id, question, answer) => {
    return await prisma.staticFAQ.update({
      where: { id },
      data: { question, answer },
    });
  },

  deleteStaticFAQ: async (id) => {
    return await prisma.staticFAQ.delete({ where: { id } });
  },

  getStaticFAQs: async ({ page = 1, search = "" } = {}) => {
    const skip = (page - 1) * LIMIT;

    const where = {
      ...(search && { question: { contains: search } }),
    };

    const [data, count] = await prisma.$transaction([
      prisma.staticFAQ.findMany({
        where,
        skip,
        take: LIMIT,
        // orderBy: { createdAt: "asc" },
      }),
      prisma.staticFAQ.count({ where }),
    ]);

    const totalPage = Math.ceil(count / LIMIT);

    return { data, totalPage };
  },

  // getDynamicFAQs: async () => {
  //   return await prisma.dynamicFAQ.findMany({ orderBy: { createdAt: "asc" } });
  // },

  // --- Static Message ---
sendStaticMessage: async ({ userId, guestId, sender, message }) => {
  const userMsg = await prisma.chatMessage.create({
    data: {
      userId: userId || null,
      guestId: userId ? null : guestId || null, // nếu có userId thì guestId = null
      sender,
      message: typeof message === "string" ? message : message.message || "",
    },
  });

  // Bot trả lời
  const botReply = await chatService.answerStaticFAQ(message);

  const botMsg = await prisma.chatMessage.create({
    data: {
      userId: userId || null,
      guestId: userId ? null : guestId || null, 
      sender: "BOT",
      message:
        typeof botReply === "string" ? botReply : JSON.stringify(botReply),
    },
  });

  return { userMessage: userMsg, botMessage: botMsg };
},


sendDynamicMessage: async (
  id,
  userId,
  guestId,
  sender,
  message,
  { genres, cinemaName, movieName, date } = {}
) => {
  // Tạo user message
  const userMsg = await prisma.chatMessage.create({
    data: {
      userId: userId || null,
      guestId: userId ? null : guestId || null, // nếu có userId thì guestId = null
      sender,
      message: typeof message === "string" ? message : message.message || "",
    },
  });

  //Bot trả lời 
  let botMsg = null;

  if (userId || guestId) {
    const faqReply = await chatService.answerDynamicFAQ(id, userId, message, {
      genres,
      cinemaName,
      movieName,
      date,
    });

    botMsg = await prisma.chatMessage.create({
      data: {
        userId: userId || null,
        guestId: userId ? null : guestId || null, // same rule
        sender: "BOT",
        message: typeof faqReply === "string" ? faqReply : JSON.stringify(faqReply),
      },
    });
  }

  return {
    userMessage: userMsg,
    botMessage: botMsg,
    type: "dynamic",
    genres,
    cinemaName,
    movieName,
    date,
  };
},

  answerStaticFAQ: async (userMessage) => {
    const faq = await prisma.staticFAQ.findFirst({
      where: { question: { contains: userMessage } },
    });
    return faq
      ? faq.answer
      : "Xin lỗi, tôi không hiểu câu hỏi. Vui lòng thử câu hỏi khác hoặc chọn từ danh sách FAQ tĩnh.";
  },

  answerDynamicFAQ: async (
    id,
    userId,
    message,
    { genres, movieName, date, cinemaName } = {}
  ) => {
    // console.log("id:", id, "message:", message);

    let finalMessage = "";

    switch (id) {
      case "Q1": {
        const prices = await prisma.ticketPrice.findMany({
          orderBy: [{ seatType: "asc" }, { dayOfWeek: "asc" }],
        });

        const seatMap = {};
        prices.forEach((p) => {
          if (!seatMap[p.seatType]) seatMap[p.seatType] = {};
          seatMap[p.seatType][p.dayOfWeek] = Number(p.price);
        });

        const weekdays = [
          "Chủ nhật",
          "Thứ 2",
          "Thứ 3",
          "Thứ 4",
          "Thứ 5",
          "Thứ 6",
          "Thứ 7",
        ];
        const lines = [];

        for (const seatType in seatMap) {
          const parts = [];
          for (let i = 0; i <= 6; i++) {
            const price = seatMap[seatType][i];
            if (price != null)
              parts.push(`${weekdays[i]} (${price.toLocaleString()} VND)`);
          }
          lines.push(`Ghế ${seatType}. ${parts.join("\n ")}.`);
        }

        finalMessage = lines.join("\n");
        break;
      }

      case "Q2": {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // bắt đầu hôm nay
        const next7Days = new Date();
        next7Days.setDate(today.getDate() + 6); // 7 ngày tính từ hôm nay
        next7Days.setHours(23, 59, 59, 999); // cuối ngày

        const showtimes = await prisma.showtime.findMany({
          where: { showDate: { gte: today, lte: next7Days } },
          include: { movie: true },
        });

        const movieMap = {};
        showtimes.forEach((st) => {
          if (st.movie) movieMap[st.movie.movieId] = st.movie.title;
        });

        const movies = Object.values(movieMap);
        finalMessage = movies.length
          ? `Phim đang chiếu từ hôm nay trong 7 ngày tới:\n- ${movies.join(
              "\n- "
            )}`
          : "Hiện không có phim nào chiếu từ hôm nay trong 7 ngày tới.";
        break;
      }

      case "Q3": {
        if (!genres) {
          finalMessage = "Vui lòng chọn thể loại phim.";
          break;
        }

        const today = new Date();
        const next7Days = new Date();
        next7Days.setDate(today.getDate() + 7);

        // Lấy showtime 7 ngày tới của các phim có thể loại đã chọn
        const showtimes = await prisma.showtime.findMany({
          where: {
            showDate: { gte: today, lte: next7Days },
            movie: {
              genres: {
                some: { genre: { name: genres } },
              },
            },
          },
          include: { movie: true },
          orderBy: { showDate: "asc" },
        });

        // Lấy danh sách phim duy nhất
        const movieMap = {};
        showtimes.forEach((st) => {
          if (st.movie) movieMap[st.movie.movieId] = st.movie.title;
        });

        const movies = Object.values(movieMap);

        finalMessage = movies.length
          ? `Phim thể loại "${genres}" có suất chiếu 7 ngày tới.- ${movies.join(
              ".\n- "
            )}.` // dấu chấm cho FE
          : `Hiện không có phim thể loại "${genres}" chiếu trong 7 ngày tới.`;

        break;
      }

      case "Q4": {
        if (!movieName) {
          finalMessage = "Vui lòng chọn phim.";
          break;
        }

        // Lấy năm hiện tại
        const today = new Date();
        let where = { movie: { title: movieName } };

        if (date) {
          // date = "MM-DD"
          const year = today.getFullYear();
          const [monthStr, dayStr] = date.split("-");
          const month = parseInt(monthStr, 10) - 1; // JS month 0-11
          const day = parseInt(dayStr, 10);

          const startDate = new Date(year, month, day, 0, 0, 0); // 00:00 AM
          const endDate = new Date(year, month, day + 1, 0, 0, 0); // ngày tiếp theo 00:00 AM
          where.showDate = { gte: startDate, lt: endDate };
        } else {
          // Không có date → lấy từ hôm nay trở đi
          const startOfToday = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            0,
            0,
            0
          );
          where.showDate = { gte: startOfToday };
        }

        const showtimes = await prisma.showtime.findMany({
          where,
          include: { room: { include: { cinema: true } }, timeSlot: true },
          orderBy: [{ showDate: "asc" }],
        });

        if (!showtimes || showtimes.length === 0) {
          finalMessage = date
            ? `Hiện không có suất chiếu nào cho phim "${movieName}" vào ngày ${date}.`
            : `Hiện không có suất chiếu nào cho phim "${movieName}" từ hôm nay.`;
          break;
        }

        const lines = showtimes.map((st) => {
          const showDateStr = st.showDate.toLocaleDateString("vi-VN");
          const time = st.timeSlot.startTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          });
          return `Rạp: ${st.room.cinema.name}, Phòng: ${st.room.name}, Ngày: ${showDateStr}, Giờ chiếu: ${time}`;
        });

        finalMessage = date
          ? `Suất chiếu phim "${movieName}" ngày ${date}:\n- ${lines.join(
              "\n- "
            )}`
          : `Tất cả suất chiếu phim "${movieName}" từ hôm nay:\n- ${lines.join(
              "\n- "
            )}`;

        break;
      }

      case "Q5": {
        const combos = await prisma.combo.findMany({
          orderBy: { createdAt: "asc" },
        });

        if (!combos || combos.length === 0) {
          finalMessage = "Hiện tại không có combo nào.";
          break;
        }

        const lines = combos.map((c) => {
          const desc = c.description ? `, ( ${c.description})` : "";
          return `${c.name}${desc}, Giá: ${Number(
            c.price
          ).toLocaleString()} VND.`; // <- dấu chấm
        });

        finalMessage = lines.join("\n");
        break;
      }

      case "Q6": {
        if (!cinemaName) {
          finalMessage = "Vui lòng chọn tên rạp.";
          break;
        }

        const cinema = await prisma.cinema.findFirst({
          where: { name: cinemaName },
        });

        if (!cinema) {
          finalMessage = `Không tìm thấy thông tin rạp "${cinemaName}".`;
        } else {
          const phone = cinema.phone
            ? `SĐT: ${cinema.phone}`
            : "SĐT: chưa cập nhật";
          const address = cinema.address
            ? `Địa chỉ: ${cinema.address}`
            : "Địa chỉ: chưa cập nhật";

          finalMessage = `Thông tin rạp "${cinema.name}". ${phone}. ${address}.`;
        }
        break;
      }

      case "Q7": {
        if (!movieName) {
          finalMessage = "Vui lòng chọn tên phim.";
          break;
        }

        const movie = await prisma.movie.findFirst({
          where: { title: movieName },
          select: { duration: true },
        });

        if (!movie) {
          finalMessage = `Không tìm thấy phim "${movieName}".`;
        } else {
          finalMessage = `Thời lượng phim "${movieName}": ${movie.duration} phút.`;
        }
        break;
      }

      case "Q8": {
        if (!movieName) {
          finalMessage = "Vui lòng chọn tên phim.";
          break;
        }

        const reviews = await prisma.review.findMany({
          where: { movie: { title: movieName } },
        });

        if (!reviews || reviews.length === 0) {
          finalMessage = `Hiện chưa có đánh giá nào cho phim "${movieName}".`;
        } else {
          const totalRating = reviews.reduce(
            (sum, r) => sum + (parseFloat(r.rating) || 0),
            0
          );
          const avgRatingRaw = totalRating / reviews.length;

          // Làm tròn 1 chữ số
          const rounded = Math.round(avgRatingRaw * 2) / 2; // làm tròn 0.5

          const avgRating = Number.isInteger(rounded)
            ? rounded.toString() // 3
            : rounded.toString().replace(".", ","); // 3.5 → 3,5

          finalMessage = `Phim "${movieName}" có đánh giá trung bình: ${avgRating}/5.`;
        }
        break;
      }

      case "Q9": {
        if (!userId) {
          finalMessage = "Chức năng này chỉ dành cho người dùng đã đăng nhập.";
          break;
        }

        // Lấy điểm thưởng từ DB
        const lp = await prisma.loyaltyPoint.findUnique({
          where: { userId },
        });

        const points = lp?.points || 0;
        finalMessage = `Điểm thành viên của bạn là: ${points} điểm.`;
        break;
      }
    }

    // console.log("finalMessage:", finalMessage);
    return finalMessage;
  },
};

module.exports = chatService;

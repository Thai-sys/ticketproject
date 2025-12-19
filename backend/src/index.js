require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { json, urlencoded } = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const chatSessionService = require("./services/chatSession.service"); // đường dẫn đúng tới service

require("./libs/prisma");

const authRoute = require("./routes/auth.router");
const userRoute = require("./routes/user.router");
const notificationRoute = require("./routes/notification.router");
const movieRoute = require("./routes/movie.router");
const ticketRoute = require("./routes/ticket.router");
const cinemaRoute = require("./routes/cinema.router");
const roomRoute = require("./routes/room.router");
const seatRoute = require("./routes/seat.router");
const timeslotRoute = require("./routes/timeslot.router");
const comboRoute = require("./routes/combo.router");
const showTimeRoute = require("./routes/showtime.router");
const reviewRoute = require("./routes/review.router");
const chatRoute = require("./routes/chat.router");
const chatSessionRoute = require("./routes/chatsession.router");
const genreRoute = require("./routes/genre.router");
const reportRoute = require("./routes/report.router");
const paymentRoute = require("./routes/payment.router");
const qrRoute = require("./routes/qr.router");
const couponRoute = require("./routes/coupon.router");
const checkPrismaHealth = require("./middlewares/prismaHealthMiddleware");

const PORT = process.env.PORT || 5000;
const app = express();

// --- Middleware ---
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(json());
app.use(urlencoded({ extended: true }));

//  Cho phép truy cập file ảnh trong thư mục uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//  Kiểm tra kết nối Prisma
app.use(checkPrismaHealth);

// --- Route test ---
app.get("/hello", (req, res) => {
  res.send("Hello world");
});

// --- Đăng ký các route ---
app.use(authRoute);
app.use("/notifications", notificationRoute);
app.use("/users", userRoute);
app.use("/movies", movieRoute);
app.use("/tickets", ticketRoute);
app.use("/cinemas", cinemaRoute);
app.use("/rooms", roomRoute);
app.use("/seats", seatRoute);
app.use("/timeslots", timeslotRoute);
app.use("/combos", comboRoute);
app.use("/showtimes", showTimeRoute);
app.use("/reviews", reviewRoute);
app.use("/chat", chatRoute);
app.use("/chatSession", chatSessionRoute);
app.use("/genres", genreRoute);
app.use("/payment", paymentRoute);
app.use("/reports", reportRoute);
app.use("/qr", qrRoute);
app.use("/coupon", couponRoute);
// --- Middleware xử lý lỗi toàn cục ---
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);
  console.error("Error stack:", err.stack);

  if (res.headersSent) {
    return next(err);
  }

  if (err?.message) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: "Lỗi hệ thống, vui lòng thử lại sau" });
});

// --- Khởi tạo HTTP server và Socket.IO ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", credentials: true },
});
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // User/Guest join session room
  socket.on("joinSession", (sessionId) => {
    socket.join(`session_${sessionId}`);
    console.log("User joined session:", `session_${sessionId}`);
  });

  // User gửi tin nhắn → phát cho admin và user trong room
  socket.on("sendMessage", async ({ sessionId, message, sender }) => {
    const msg = await chatSessionService.sendMessage({
      sessionId,
      sender,
      message,
    });

    // Realtime cho admin
    io.to("admin").emit("newMessage", msg);

    // Realtime cho user/guest trong session room
    io.to(`session_${sessionId}`).emit("newMessage", msg); //  prefix phải giống join
  });

  // Admin join room quản lý tất cả session
  socket.on("joinAdmin", () => {
    socket.join("admin");
    console.log("Admin joined");
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});


// --- Khởi chạy server ---
server.listen(PORT, (error) => {
  if (!error) console.log(` Server đang chạy tại: http://localhost:${PORT}`);
  else console.log(" Lỗi khởi động server:", error);
});

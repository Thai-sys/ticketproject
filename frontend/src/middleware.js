// chỉ cho sử dụng khi đăng nhập
// import { NextResponse } from "next/server";
// import { auth } from "./lib/session";

// export default async function middleware(req) {
//   if (req.method !== "GET") return NextResponse.next();

//   const path = req.nextUrl.pathname;
//   const user = await auth();

//   const PUBLIC_ROUTES = ["/", "/login", "/forgotPassword"];
//   const isPublicRoute = PUBLIC_ROUTES.includes(path);
//   const isAdminRoute = path.startsWith("/admin");

//   // --- Public routes ---
//   if (isPublicRoute) {
//     if (user && (path === "/" || path === "/login")) {
//       if (user.role === "ADMIN")
//         return NextResponse.redirect(new URL("/admin", req.url));
//       if (user.role === "USER")
//         return NextResponse.redirect(new URL("/home", req.url));
//     }
//     return NextResponse.next();
//   }

//   // --- Admin routes ---
//   if (isAdminRoute) {
//     if (!user) return NextResponse.redirect(new URL("/login", req.url));
//     if (user.role !== "ADMIN")
//       return NextResponse.redirect(new URL("/home", req.url));
//     return NextResponse.next();
//   }

//   // --- Private routes for users ---
//   if (path.startsWith("/home")) {
//     if (!user) return NextResponse.redirect(new URL("/login", req.url));
//     return NextResponse.next();
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
// };


//admin vao dc home

// import { NextResponse } from "next/server";
// import { auth } from "./lib/session";

// export default async function middleware(req) {
//   const path = req.nextUrl.pathname;
//   const user = await auth(); // Lấy user nếu đã login

//   // --- Định nghĩa các route ---
//   const PUBLIC_GUEST_ONLY_ROUTES = ["/", "/login", "/register"];
//   const PUBLIC_ALL_ROUTES = ["/forgotPassword"];
//   const isGuestOnlyRoute = PUBLIC_GUEST_ONLY_ROUTES.includes(path);
//   const isPublicRoute = PUBLIC_ALL_ROUTES.includes(path);
//   const isAdminRoute = path.startsWith("/admin");

//   // --- Các route chỉ dành cho guest ---
//   if (isGuestOnlyRoute) {
//     if (user) {
//       // Nếu đã login thì redirect theo role
//       if (user.role === "ADMIN") {
//         return NextResponse.redirect(new URL("/admin", req.url));
//       }
//       if (user.role === "USER") {
//         return NextResponse.redirect(new URL("/home", req.url));
//       }
//     }
//     return NextResponse.next(); // guest truy cập bình thường
//   }

//   // --- Các route public cho tất cả (guest và user) ---
//   if (isPublicRoute) {
//     return NextResponse.next(); // không redirect, ai cũng vô được
//   }

//   // --- Các route admin ---
//   if (isAdminRoute) {
//     if (!user) return NextResponse.redirect(new URL("/login", req.url));
//     if (user.role !== "ADMIN")
//       return NextResponse.redirect(new URL("/home", req.url));
//     return NextResponse.next(); // admin hợp lệ
//   }

//   // --- Các route khác (user hoặc guest) ---
//   return NextResponse.next();
// }

// // --- Cấu hình middleware ---
// export const config = {
//   matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
// };



//admin ko vao dc home
import { NextResponse } from "next/server";
import { auth } from "./lib/session";

export default async function middleware(req) {
  const path = req.nextUrl.pathname;
  const user = await auth(); // Lấy user nếu đã login

  // --- Định nghĩa các route ---
  const PUBLIC_GUEST_ONLY_ROUTES = ["/", "/login", "/register"];
  const PUBLIC_ALL_ROUTES = ["/forgotPassword"];
  const isGuestOnlyRoute = PUBLIC_GUEST_ONLY_ROUTES.includes(path);
  const isPublicRoute = PUBLIC_ALL_ROUTES.includes(path);
  const isAdminRoute = path.startsWith("/admin");
  const isUserHomeRoute = path.startsWith("/home");

  // --- Ngăn Admin vào home ---
  if (isUserHomeRoute && user?.role === "ADMIN") {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  // --- Các route chỉ dành cho guest ---
  if (isGuestOnlyRoute) {
    if (user) {
      // Redirect theo role
      if (user.role === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      if (user.role === "USER") {
        return NextResponse.redirect(new URL("/home", req.url));
      }
    }
    return NextResponse.next(); // guest truy cập bình thường
  }

  // --- Các route public cho tất cả ---
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // --- Các route admin ---
  if (isAdminRoute) {
    if (!user) return NextResponse.redirect(new URL("/login", req.url));
    if (user.role !== "ADMIN")
      return NextResponse.redirect(new URL("/home", req.url));
    return NextResponse.next(); // admin hợp lệ
  }

  // --- Các route khác (USER hoặc guest) ---
  return NextResponse.next();
}

// --- Cấu hình middleware ---
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};

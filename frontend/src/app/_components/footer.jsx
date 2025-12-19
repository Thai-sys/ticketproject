
"use client";

import { Facebook, Youtube, Phone, Mail, MapPin } from "lucide-react";
import Link from "next/link";

export const Footer = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 text-gray-700 mt-10">
      {/* --- Nội dung chính --- */}
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8 text-sm">
    
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">CTU Cinema</h3>
          <ul className="space-y-2">
            <li><Link href="#">Giới Thiệu</Link></li>
            {/* <li><Link href="#">Tiện Ích Online</Link></li> */}
            {/* <li><Link href="#">Thẻ Quà Tặng</Link></li> */}
            <li><Link href="#">Tuyển Dụng</Link></li>
            <li><Link href="#">Liên Hệ Quảng Cáo</Link></li>
            <li><Link href="#">Dành cho đối tác</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Điều khoản sử dụng</h3>
          <ul className="space-y-2">
            <li><Link href="#">Điều Khoản Chung</Link></li>
            <li><Link href="#">Điều Khoản Giao Dịch</Link></li>
            <li><Link href="#">Chính Sách Thanh Toán</Link></li>
            <li><Link href="#">Chính Sách Bảo Mật</Link></li>
            <li><Link href="#">Câu Hỏi Thường Gặp</Link></li>
          </ul>
        </div>

     
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Kết nối với chúng tôi</h3>
          <div className="flex items-center gap-3 mb-3">
            <Link href="#" className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition">
              <Facebook className="h-4 w-4" />
            </Link>
            <Link href="#" className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition">
              <Youtube className="h-4 w-4" />
            </Link>
            <Link href="#" className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition">
              <Mail className="h-4 w-4" />
            </Link>
          </div>
          <img
            src="https://tse3.mm.bing.net/th/id/OIP.flDlMX_vbcQSPQiBKvMcfAHaFJ?rs=1&pid=ImgDetMain&o=7&rm=3"
            alt="Đã thông báo Bộ Công Thương"
            className="h-12 object-contain"
          />
        </div>

    
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Chăm sóc khách hàng</h3>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-red-500" /> <span>Hotline: 1900 6017</span>
            </li>
            <li>Giờ làm việc: 8:00 - 22:00 (Tất cả các ngày kể cả Lễ Tết)</li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-red-500" /> <span>ctuemail@ctu.cinema.vn</span>
            </li>
          </ul>
        </div>
      </div>

    
      <div className="border-t border-gray-200 bg-white py-4 text-center text-xs text-gray-500">
        <p>
          CÔNG TY TNHH CJ CTU VIỆT NAM — Giấy CN ĐKKD: 0303675393, cấp bởi Sở KHĐT TP. Hồ Chí Minh.
        </p>
        <p>
          Địa chỉ: Lầu 2, số 7/28, Đường Lý Tự Trọng, P. Ninh Kiều, TP.CT — Hotline: 1900 6017
        </p>
        <p className="mt-1">COPYRIGHT © 2025 CJ CTU VIETNAM CO., LTD. ALL RIGHTS RESERVED</p>
      </div>
    </footer>
  );
};

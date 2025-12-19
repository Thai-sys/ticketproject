"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function LoadingProvider({ children }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);   // ban đầu true để chạy khi vào /admin

  useEffect(() => {
    // mỗi lần pathname đổi -> chạy
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      {loading && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="animate-spin h-10 w-10 border-4 border-white border-t-transparent rounded-full"></div>
        </div>
      )}

      {children}
    </>
  );
}

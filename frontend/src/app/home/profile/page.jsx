"use client";
import { useCallback, useEffect, useState } from "react";
import { currentUser, getPoints } from "@/actions/auth-action";
import ProfileTable from "./_components/profile-table";
import { Header } from "@/app/_components/header";
import { Footer } from "@/app/_components/footer";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
  
      const resUser = await currentUser();
      console.log(resUser)
      if (resUser?.ok && resUser?.data?.user) {
        let userData = resUser.data.user;

      
        const resPoints = await getPoints();
        if (resPoints?.ok && resPoints?.data?.points !== undefined) {
          userData = { ...userData, points: resPoints.data.points };
        }

        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Lỗi khi tải thông tin người dùng:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-gray-500">
        Đang tải thông tin người dùng...
      </div>
    );
  if (!user)
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        Không thể tải thông tin người dùng. Vui lòng đăng nhập lại.
      </div>
    );
  return (
    <div className="flex flex-col w-full items-center p-6 md:p-10">
      <Header />
      <div className="max-w-3xl mx-auto p-6 text-white">
        <h1 className="text-2xl font-semibold mb-6">Thông tin cá nhân</h1>
        <ProfileTable user={user} refreshUser={fetchUser} />
      </div>
      <Footer />
    </div>
  );
}

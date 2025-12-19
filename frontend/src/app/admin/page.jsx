"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, User, Loader2 } from "lucide-react";
import { currentUser } from "@/actions/auth-action";
import { getDashboardInformation } from "@/actions/report-action";
import { toast } from "sonner";

// import ProfileTable from "./_components/profile-table";
import DashboardInformation from "./_components/dashboard-information";

export default function AdminDashboardPage() {
  const [user, setUser] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const router = useRouter();

  const fetchCurrentUser = async () => {
    const res = await currentUser();
    if (res?.ok && res?.data?.user) {
      setUser(res.data.user);
    } else {
      toast.error("Cần đăng nhập!");
      router.push("/login");
    }
  };

  const fetchDashboardInformation = async () => {
    setLoadingDashboard(true);
    const res = await getDashboardInformation();
    if (res?.ok) {
      setDashboardData(res.data);
    }
    setLoadingDashboard(false);
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchDashboardInformation();
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-400">
       
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="flex justify-between items-center h-16 mb-8 border-b border-gray-700 pb-4">
        <h1 className="text-3xl font-extrabold flex items-center space-x-2">
          {/* <LayoutDashboard className="w-8 h-8" /> */}
          <span>Dashboard</span>
        </h1>

        <div className="flex items-center space-x-3">
          <User className="w-6 h-6" />
          <div className="text-right">
            <p className="font-semibold">{user.fullName}</p>
            <p className="text-sm text-gray-400">{user.email}</p>
            <p className="text-xs text-gray-500 italic">{user.role}</p>
          </div>
        </div>
      </header>

      {/* Dashboard */}
      {loadingDashboard ? (
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DashboardInformation data={dashboardData} />
      )}

    
      {/*
      <ProfileTable
        user={user}
        onRefresh={fetchCurrentUser}
      />
      */}
    </>
  );
}

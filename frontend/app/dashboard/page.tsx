"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/utils/api";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    api
      .get("/auth/profile")
      .then((res) => setUser(res.data))
      .catch(() => {
        router.push("/login");
      });
  }, [router]);

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      api.post("/auth/logout").finally(() => router.push("/login"));
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center w-96">
          <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

          {user ? (
            <>
              <p className="mb-6">Welcome, {user.name}! 🎉</p>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

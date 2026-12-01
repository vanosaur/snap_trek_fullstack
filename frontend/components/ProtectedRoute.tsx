"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import api from "@/utils/api";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    api.get("/auth/profile").then(() => {
      if (active) setLoading(false);
    }).catch(() => {
      if (active) router.replace("/login");
    });
    return () => { active = false; };
  }, [router]);

  if (loading) return null; // render nothing until check finishes

  return <>{children}</>;
}

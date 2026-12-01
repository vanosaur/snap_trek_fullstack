"use client";

import { useRouter } from "next/navigation";
import DesktopSidebar from "../../components/DesktopSidebar";
import HomeFeedDesktop from "../../components/HomeFeedDesktop";
import StoriesBar from "../../components/StoriesBar";
import BottomNav from "../../components/BottomNav";


export default function Home() {
  const router = useRouter();
  return (

    // Added md:flex-row so sidebar and content sit side-by-side on desktop
    <div className="bg-canvas min-h-screen text-primary flex flex-col lg:flex-row">

      {/* --- MOBILE ONLY: Bottom Navigation --- */}
      <BottomNav />

      {/* --- DESKTOP ONLY: Left Sidebar --- */}
      <aside className="hidden lg:block w-[250px] xl:w-[300px] border-r border-default min-h-screen sticky top-0 h-screen overflow-y-auto">
        <DesktopSidebar active="home" onCreateClick={() => {
          router.push("/upload");
        }} />
      </aside>

      {/* --- VISIBLE ON ALL SCREENS: Main Feed --- */}
      <main className="flex-1 min-w-0 flex justify-center p-0 lg:px-4 lg:py-6">
        <div className="w-full max-w-[650px]">
          <HomeFeedDesktop />
        </div>
      </main>

      {/* --- DESKTOP ONLY: Right Spacing --- */}
      <div className="hidden xl:flex w-[220px]" />

    </div>
  );
}

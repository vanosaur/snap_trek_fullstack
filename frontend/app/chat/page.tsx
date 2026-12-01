"use client";

import DesktopSidebar from "../../components/DesktopSidebar";
import BottomNav from "../../components/BottomNav";
import ChatInterface from "../../components/ChatInterface";

export default function ChatPage() {
    return (
        <div className="bg-canvas min-h-screen text-primary font-sans selection:bg-brand/30 overflow-hidden">

            {/* BACKGROUND AMBIANCE */}
            <div className="fixed top-[-20%] left-[-20%] w-[600px] h-[600px] bg-brand/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed bottom-[-20%] right-[-20%] w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

            {/* MOBILE LAYOUT */}
            <div className="lg:hidden relative z-10 flex h-[calc(100dvh_-_64px_-_env(safe-area-inset-bottom))] w-full flex-col">
                <div className="min-h-0 flex-1 overflow-hidden">
                    <ChatInterface />
                </div>
                <BottomNav />
            </div>

            {/* DESKTOP LAYOUT */}
            <div className="hidden lg:flex relative z-10 h-dvh">
                <div className="w-[280px] xl:w-[320px] flex-shrink-0">
                    <DesktopSidebar active="chat" onCreateClick={() => {}} />

                </div>

                <div className="flex-1 flex items-center justify-center p-6">
                    <ChatInterface />
                </div>
            </div>
        </div>
    );
}

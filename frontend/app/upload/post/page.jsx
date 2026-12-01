"use client";

import UploadPost from "../../../components/UploadPost"; // Import the component
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-canvas px-4 py-8 text-primary sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/upload" className="mb-8 inline-flex items-center gap-2 rounded-full border border-default bg-surface px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-subtle hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> All formats
        </Link>
        <div className="flex justify-center"><UploadPost /></div>
      </div>
    </main>
  );
}

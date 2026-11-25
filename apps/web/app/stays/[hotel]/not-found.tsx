import React from "react";
import Link from "next/link";
import { Header, Footer } from "@letgetgo/ui";
import { Building2, ArrowLeft } from "lucide-react";

export default function StayNotFound() {
  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/stays" />
      <main className="w-full flex-1 max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <Building2 className="w-16 h-16 text-navy/40 mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
          Property Not Found
        </h1>
        <p className="text-sm text-muted">
          The requested Kerala stay offer may have been unlisted, moved, or expired.
        </p>
        <div className="pt-2">
          <Link
            href="/stays"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy/90 shadow transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Stays Search</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

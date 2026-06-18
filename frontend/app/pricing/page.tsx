"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthContext";

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-[85vh] bg-slate-950 text-white py-16 px-6">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Hero */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 text-xs px-3 py-1.5 rounded-full">
            Simple & Transparent Pricing
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Flexible Paid Compilation</h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Browse schemas, test form inputs, and view samples for free. Pay only when you compile scannable barcode files.
          </p>
        </div>

        {/* Pricing Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-2xl mx-auto">
          {/* Free Tier */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 flex flex-col justify-between space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white">Browsing & Testing</h2>
              <p className="text-xs text-slate-400 mt-1">Explore form variables and schemas</p>
              <div className="mt-4 text-3xl font-black text-white">$0.00</div>
              <ul className="mt-6 space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Access all 50 US state schemas
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Pre-fill form inputs with sample data
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Save drafts of progress
                </li>
              </ul>
            </div>
            <Link
              href="/"
              className="w-full text-center py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl transition"
            >
              Browse States
            </Link>
          </div>

          {/* Paid Tier */}
          <div className="bg-indigo-950/20 border border-indigo-500/30 rounded-2xl p-8 flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-indigo-600 text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider text-white">
              Paid-Create
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Barcode Generation</h2>
              <p className="text-xs text-slate-400 mt-1">Deduct credit atomically on compile</p>
              <div className="mt-4 text-3xl font-black text-indigo-400">$1.00 <span className="text-xs text-slate-500 font-normal">/ compile</span></div>
              <ul className="mt-6 space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold">✓</span> Compile scannable AAMVA PDF417
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold">✓</span> Download SVG & PNG vector graphics
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold">✓</span> Free unlimited redownloads from history
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-indigo-400 font-bold">✓</span> Automatic refund if compilation fails
                </li>
              </ul>
            </div>
            {user ? (
              <Link
                href="/"
                className="w-full text-center py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-xl shadow-lg shadow-indigo-950 transition text-white"
              >
                Compile Now
              </Link>
            ) : (
              <Link
                href="/auth"
                className="w-full text-center py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-xl shadow-lg shadow-indigo-950 transition text-white"
              >
                Sign Up to Compile
              </Link>
            )}
          </div>
        </div>

        {/* Footer Notes */}
        <div className="text-center text-xs text-slate-500 max-w-lg mx-auto">
          New users are automatically granted a complimentary starting balance of <strong className="text-slate-400">$10.00</strong> to evaluate compilation outputs.
        </div>
      </div>
    </main>
  );
}

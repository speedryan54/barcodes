"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";

export default function Navbar() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push("/auth");
  };

  const isAdmin = profile?.roles?.includes("admin");

  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            ID
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none">AAMVA Barcode Compiler</h1>
            <p className="text-xs text-slate-400 leading-none mt-0.5">PDF417 · Multi-State · UW Cybersecurity</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold">
          <Link href="/states" className="text-slate-400 hover:text-white transition">States</Link>
          <Link href="/pricing" className="text-slate-400 hover:text-white transition">Pricing</Link>
          {user && (
            <>
              <Link href="/history" className="text-slate-400 hover:text-white transition">History</Link>
              <Link href="/balance" className="text-slate-400 hover:text-white transition">Balance</Link>
            </>
          )}
        </nav>

        {/* Navigation / User Actions */}
        <div className="flex items-center gap-4">
          {loading ? (
            <div className="text-xs text-slate-500">Loading session…</div>
          ) : user ? (
            <>
              {/* User Balance */}
              <Link href="/balance" className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-xs hover:bg-slate-700 hover:border-slate-600 transition">
                <span className="text-slate-400 font-medium">Balance:</span>
                <span className="text-emerald-400 font-bold">${profile?.balance?.toFixed(2) ?? "0.00"}</span>
              </Link>

              {/* Admin Link */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="text-xs font-semibold bg-indigo-950/60 text-indigo-400 border border-indigo-800/50 px-3 py-1.5 rounded-lg hover:bg-indigo-900/50 transition"
                >
                  Admin Panel
                </Link>
              )}

              {/* User Email & Logout */}
              <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                <span className="text-xs text-slate-400 hidden sm:inline">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <Link
              href="/auth"
              className="text-xs font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500 transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

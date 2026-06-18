"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";
import { fetchUserHistory, downloadHistoryItem, UserHistoryItem } from "@/lib/api";

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [history, setHistory] = useState<UserHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Route guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth?redirect=/history");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    setLoadingHistory(true);
    fetchUserHistory()
      .then(setHistory)
      .catch((e) => setErrorMsg(e.message || "Failed to load history"))
      .finally(() => setLoadingHistory(false));
  }, [user]);

  const handleDownload = async (id: number, type: "svg" | "png") => {
    try {
      const { content, filename, mime } = await downloadHistoryItem(id, type);
      const blob = type === "svg" ? new Blob([content], { type: mime }) : content;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || "Download failed");
    }
  };

  if (authLoading || !user) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <svg className="animate-spin w-5 h-5 text-indigo-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Authorizing history view…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[85vh] bg-slate-950 text-white py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Purchase History</h1>
          <p className="text-slate-400 text-sm mt-1">Re-download your previously compiled scannable barcode records for free at any time.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-900/30 border border-red-700/50 text-red-300 px-4 py-3 rounded-lg text-sm">
            {errorMsg}
          </div>
        )}

        {loadingHistory ? (
          <div className="text-center py-20 text-slate-500 text-sm">Loading purchase history…</div>
        ) : history.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl p-8 space-y-4">
            <p className="text-slate-500 text-sm">You have not compiled any barcodes yet.</p>
            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg transition"
            >
              Start Compiling
            </button>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/20 text-slate-400 text-xs uppercase font-semibold">
                    <th className="py-3.5 px-4">Compile ID</th>
                    <th className="py-3.5 px-4">Person Name</th>
                    <th className="py-3.5 px-4">State</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4 text-right">Actions (Free Download)</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/10 transition">
                      <td className="py-4 px-4 font-mono text-xs text-slate-400">#BC-{item.id}</td>
                      <td className="py-4 px-4 font-medium text-slate-200">{item.name || "Unnamed"}</td>
                      <td className="py-4 px-4 font-bold text-indigo-400">{item.state_code}</td>
                      <td className="py-4 px-4 text-xs text-slate-400">
                        {new Date(item.created_at).toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleDownload(item.id, "svg")}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 text-xs font-semibold rounded-md transition flex items-center gap-1.5"
                          >
                            Download SVG
                          </button>
                          <button
                            onClick={() => handleDownload(item.id, "png")}
                            className="px-3 py-1.5 bg-indigo-950/40 hover:bg-indigo-900/30 text-indigo-400 border border-indigo-900/50 hover:border-indigo-800/50 text-xs font-semibold rounded-md transition flex items-center gap-1.5"
                          >
                            Download PNG
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

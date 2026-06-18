"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";
import { fetchTransactions, topupBalance, BalanceTransaction } from "@/lib/api";

export default function BalancePage() {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<BalanceTransaction[]>([]);
  const [loadingTxs, setLoadingTxs] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toppingUp, setToppingUp] = useState(false);

  // Route guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth?redirect=/balance");
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    if (!user) return;
    setLoadingTxs(true);
    try {
      const data = await fetchTransactions();
      setTransactions(data);
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to load transaction logs");
    } finally {
      setLoadingTxs(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleTopUp = async () => {
    setToppingUp(true);
    setErrorMsg(null);
    try {
      await topupBalance();
      await refreshProfile(); // Refresh context balance in Navbar
      await loadData(); // Reload logs table
    } catch (e: any) {
      setErrorMsg(e.message || "Top-up simulation failed");
    } finally {
      setToppingUp(false);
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
          Authorizing balance view…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[85vh] bg-slate-950 text-white py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Account Balance & Billing</h1>
            <p className="text-slate-400 text-sm mt-1">Audit compile charges, refunds, and add credits to your account.</p>
          </div>
          <button
            onClick={handleTopUp}
            disabled={toppingUp}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-900/20 transition flex items-center gap-2"
          >
            {toppingUp ? "Processing…" : "Simulate Top-Up +$20.00"}
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-900/30 border border-red-700/50 text-red-300 px-4 py-3 rounded-lg text-sm">
            {errorMsg}
          </div>
        )}

        {/* Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Available Balance</span>
            <span className="text-4xl font-black text-emerald-400 mt-2">${profile?.balance?.toFixed(2) ?? "0.00"}</span>
            <span className="text-[10px] text-slate-500 mt-4">Charged automatically at $1.00 per scannable PDF417 compile.</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Transactions</span>
            <span className="text-4xl font-black text-indigo-400 mt-2">{transactions.length}</span>
            <span className="text-[10px] text-slate-500 mt-4">Audit log of all balance changes.</span>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">Transaction History</h2>
          
          {loadingTxs ? (
            <div className="text-center py-12 text-slate-500 text-sm">Loading transaction logs…</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 border border-slate-850 rounded-xl text-slate-500 text-sm">
              No transactions logged yet. Try simulating a top-up or compiling a barcode!
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/20 text-slate-400 text-xs uppercase font-semibold">
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-slate-800/50 hover:bg-slate-800/10 transition">
                        <td className="py-3.5 px-4 font-mono text-xs">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tx.type === "topup" ? "bg-emerald-950/60 border border-emerald-800/40 text-emerald-400" :
                            tx.type === "compile_debit" ? "bg-red-950/60 border border-red-800/40 text-red-400" :
                            tx.type === "compile_refund" ? "bg-indigo-950/60 border border-indigo-800/40 text-indigo-400" :
                            "bg-slate-950/60 border border-slate-800/40 text-slate-400"
                          }`}>
                            {tx.type.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{tx.description}</td>
                        <td className={`py-3.5 px-4 font-bold ${tx.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {tx.amount > 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs text-slate-500">
                          {new Date(tx.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

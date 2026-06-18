"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/AuthContext";
import { useRouter } from "next/navigation";

interface AdminUser {
  id: string;
  email: string;
  created_at: string;
  balance: number;
  roles: string[];
}

interface CompileHistory {
  id: number;
  state_code: string;
  created_at: string;
  email: string;
  name?: string;
}

interface AdminTransaction {
  id: number;
  user_id: string;
  email: string;
  amount: number;
  type: string;
  description: string;
  created_at: string;
}

export default function AdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [history, setHistory] = useState<CompileHistory[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Edit states
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState<string>("");
  const [editRole, setEditRole] = useState<string>("");
  const [updating, setUpdating] = useState(false);

  const isAdmin = profile?.roles?.includes("admin");

  // Route guard
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/auth");
      } else if (!isAdmin) {
        router.push("/");
      }
    }
  }, [user, profile, authLoading, router, isAdmin]);

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const { data: { session } } = await import("@/lib/supabaseClient").then(m => m.supabase.auth.getSession());
      const token = session?.access_token;
      if (!token) throw new Error("No access token found");

      // Fetch users
      const usersRes = await fetch(`${API_BASE}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!usersRes.ok) throw new Error("Failed to load users list");
      const usersData = await usersRes.json();
      setUsers(usersData.users);

      // Fetch history
      const historyRes = await fetch(`${API_BASE}/api/admin/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!historyRes.ok) throw new Error("Failed to load compile history");
      const historyData = await historyRes.json();
      setHistory(historyData.history);

      // Fetch all transactions
      const txRes = await fetch(`${API_BASE}/api/admin/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!txRes.ok) throw new Error("Failed to load transaction history");
      const txData = await txRes.json();
      setTransactions(txData.transactions);

    } catch (e: any) {
      setErrorMsg(e.message || "Failed to load admin data");
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleStartEdit = (usr: AdminUser) => {
    setEditingUserId(usr.id);
    setEditBalance(usr.balance.toString());
    setEditRole(usr.roles[0] || "user");
  };

  const handleSaveEdit = async (userId: string) => {
    setUpdating(true);
    setErrorMsg(null);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const { data: { session } } = await import("@/lib/supabaseClient").then(m => m.supabase.auth.getSession());
      const token = session?.access_token;
      
      // 1. Update role
      const roleRes = await fetch(`${API_BASE}/api/admin/users/${userId}/role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: editRole })
      });
      if (!roleRes.ok) throw new Error("Failed to update user role");

      // 2. Update balance
      const balanceRes = await fetch(`${API_BASE}/api/admin/users/${userId}/balance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parseFloat(editBalance) || 0 })
      });
      if (!balanceRes.ok) throw new Error("Failed to update user balance");

      setEditingUserId(null);
      await loadAdminData();
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to update user details");
    } finally {
      setUpdating(false);
    }
  };

  if (authLoading || !user || !isAdmin) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <svg className="animate-spin w-5 h-5 text-indigo-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Authorizing admin panel…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Manage user authentication profiles, account balances, and audit transaction logs.</p>
          </div>
          <button 
            onClick={loadAdminData}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg transition"
          >
            Refresh Data
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-900/30 border border-red-700/50 text-red-300 px-4 py-3 rounded-lg text-sm">
            {errorMsg}
          </div>
        )}

        {loadingData ? (
          <div className="text-center py-20 text-slate-500 text-sm">Loading database records…</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* User Management */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md">
                <h2 className="text-lg font-bold mb-4 text-white">User Accounts</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-semibold">
                        <th className="py-3 px-2">Email</th>
                        <th className="py-3 px-2">Roles</th>
                        <th className="py-3 px-2">Balance</th>
                        <th className="py-3 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((usr) => (
                        <tr key={usr.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition">
                          <td className="py-4 px-2 font-medium">{usr.email}</td>
                          <td className="py-4 px-2">
                            {editingUserId === usr.id ? (
                              <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                              >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="support">Support</option>
                                <option value="moderator">Moderator</option>
                              </select>
                            ) : (
                              <span className="inline-block bg-indigo-950/60 border border-indigo-800/40 text-indigo-400 text-xs px-2 py-0.5 rounded-full">
                                {usr.roles.join(", ") || "user"}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-2">
                            {editingUserId === usr.id ? (
                              <input
                                type="number"
                                step="0.5"
                                value={editBalance}
                                onChange={(e) => setEditBalance(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white w-20"
                              />
                            ) : (
                              <span className="text-emerald-400 font-bold">${usr.balance.toFixed(2)}</span>
                            )}
                          </td>
                          <td className="py-4 px-2 text-right">
                            {editingUserId === usr.id ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  disabled={updating}
                                  onClick={() => handleSaveEdit(usr.id)}
                                  className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded transition text-white"
                                >
                                  Save
                                </button>
                                <button
                                  disabled={updating}
                                  onClick={() => setEditingUserId(null)}
                                  className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded transition"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleStartEdit(usr)}
                                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
                              >
                                Edit User
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Transaction History Logs */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md">
                <h2 className="text-lg font-bold mb-4 text-white">System Balance Transactions</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-semibold">
                        <th className="py-3 px-2">User Email</th>
                        <th className="py-3 px-2">Amount</th>
                        <th className="py-3 px-2">Type</th>
                        <th className="py-3 px-2">Description</th>
                        <th className="py-3 px-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-500 text-xs">No transactions recorded.</td>
                        </tr>
                      ) : (
                        transactions.map((tx) => (
                          <tr key={tx.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition text-xs">
                            <td className="py-3 px-2 font-medium">{tx.email}</td>
                            <td className={`py-3 px-2 font-bold ${tx.amount >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                              {tx.amount >= 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                            </td>
                            <td className="py-3 px-2 text-slate-400">{tx.type}</td>
                            <td className="py-3 px-2 text-slate-300">{tx.description}</td>
                            <td className="py-3 px-2 text-slate-500">{new Date(tx.created_at).toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Compile History Logs */}
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md">
                <h2 className="text-lg font-bold mb-4 flex items-center justify-between">
                  <span>Compilation Logs</span>
                  <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full font-semibold">
                    {history.length}
                  </span>
                </h2>
                <div className="space-y-4 max-h-[750px] overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <p className="text-slate-500 text-sm py-4 text-center">No compiled records found.</p>
                  ) : (
                    history.map((log) => (
                      <div key={log.id} className="border border-slate-800/80 rounded-lg p-3.5 bg-slate-950/40 hover:bg-slate-950 transition space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-indigo-400">State: {log.state_code}</span>
                          <span className="text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs font-semibold text-indigo-200 truncate">{log.name || "Unnamed"}</p>
                        <p className="text-xs font-medium text-slate-400 truncate">{log.email}</p>
                        <p className="text-[10px] text-slate-500">{new Date(log.created_at).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}

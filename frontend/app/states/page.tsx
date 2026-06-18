"use client";

import { useEffect, useState } from "react";
import { fetchStates, StateInfo } from "@/lib/api";
import StateSelector from "@/components/StateSelector";
import { useRouter } from "next/navigation";

export default function StatesListPage() {
  const [states, setStates] = useState<StateInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchStates()
      .then(setStates)
      .catch(() => setError("Cannot reach the backend. Is it running on port 8000?"))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (code: string) => {
    router.push(`/states/${code}`);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 text-xs px-3 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            AAMVA D20 Standard · PDF417 Encoding
          </div>
          <h2 className="text-4xl font-extrabold text-white mb-3 tracking-tight">
            Supported US States
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Select a US state below to load its AAMVA field schema, customize form fields, and generate your barcode.
          </p>
        </div>

        {/* State selector */}
        <div className="rounded-2xl bg-slate-900/40 border border-slate-800/50 p-8">
          <h2 className="text-lg font-bold text-white mb-6">Select a State</h2>

          {loading && (
            <div className="flex items-center gap-3 text-slate-400 text-sm py-8 justify-center">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Loading states from backend…
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-900/30 border border-red-700/50 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && states.length === 0 && (
            <p className="text-slate-400 text-sm">No state configs found. Add JSON files to <code className="text-indigo-400">backend/configs/</code>.</p>
          )}

          {!loading && !error && states.length > 0 && (
            <StateSelector states={states} onSelect={handleSelect} />
          )}
        </div>
      </div>
    </main>
  );
}

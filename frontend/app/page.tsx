"use client";

import { useEffect, useState } from "react";
import { fetchStates, StateInfo } from "@/lib/api";
import StateSelector from "@/components/StateSelector";
import { useRouter } from "next/navigation";

export default function HomePage() {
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
    router.push(`/compile/${code}`);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            ID
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none">AAMVA Barcode Compiler</h1>
            <p className="text-xs text-slate-400 leading-none mt-0.5">PDF417 · Multi-State · UW Cybersecurity</p>
          </div>
          {!loading && (
            <span className="ml-auto text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-800/50 px-2 py-1 rounded-full">
              {states.length} state{states.length !== 1 ? "s" : ""} loaded
            </span>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 text-xs px-3 py-1.5 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            AAMVA D20 Standard · PDF417 Encoding
          </div>
          <h2 className="text-4xl font-extrabold text-white mb-3 tracking-tight">
            Generate Driver License Barcodes
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Select a US state to load its AAMVA field schema.
            Fill in the form, compile, and download a scannable PDF417 barcode.
          </p>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {[
            { n: "01", title: "Choose State", desc: "Each state has its own AAMVA field requirements, IIN, and jurisdiction subfile." },
            { n: "02", title: "Fill the Form", desc: "The form adapts dynamically per state — only the fields that state uses appear." },
            { n: "03", title: "Compile & Download", desc: "Download SVG (vector) or PNG (raster) PDF417 barcode ready to print or scan." },
          ].map(({ n, title, desc }) => (
            <div key={n} className="rounded-xl bg-slate-900/50 border border-slate-800/50 p-5">
              <span className="text-2xl font-black text-indigo-500/40">{n}</span>
              <h3 className="font-semibold text-white mt-1 mb-1">{title}</h3>
              <p className="text-sm text-slate-400">{desc}</p>
            </div>
          ))}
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

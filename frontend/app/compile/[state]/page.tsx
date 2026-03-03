"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchStateSchema, fetchStateSample, StateConfig, CompileResult } from "@/lib/api";
import DynamicForm from "@/components/DynamicForm";
import BarcodePreview from "@/components/BarcodePreview";

export default function CompilePage() {
    const { state } = useParams<{ state: string }>();
    const router = useRouter();
    const stateCode = state?.toUpperCase() ?? "";

    const [config, setConfig] = useState<StateConfig | null>(null);
    const [sampleData, setSampleData] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<CompileResult | null>(null);

    useEffect(() => {
        if (!stateCode) return;
        setLoading(true);
        setError(null);
        setResult(null);

        Promise.all([fetchStateSchema(stateCode), fetchStateSample(stateCode)])
            .then(([cfg, sample]) => {
                setConfig(cfg);
                setSampleData(sample);
            })
            .catch((err) => setError(err.message || "Failed to load state schema"))
            .finally(() => setLoading(false));
    }, [stateCode]);

    return (
        <main className="min-h-screen bg-slate-950 text-white">
            {/* Header */}
            <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
                    <button
                        id="back-btn"
                        onClick={() => router.push("/")}
                        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition mr-2"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        All States
                    </button>
                    <div className="w-px h-5 bg-slate-700" />
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                        {stateCode}
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white leading-none">
                            {config?.state_name ?? stateCode}
                        </h1>
                        <p className="text-xs text-slate-400 leading-none mt-0.5">
                            {config ? `IIN ${config.iin} · AAMVA v${config.aamva_version} · Subfile ${config.jurisdiction_subfile}` : "Loading…"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-10">
                {loading && (
                    <div className="flex items-center justify-center gap-3 text-slate-400 text-sm py-24">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Loading {stateCode} schema…
                    </div>
                )}

                {error && (
                    <div className="rounded-xl bg-red-900/30 border border-red-700/50 p-6 text-red-300 text-sm max-w-lg mx-auto mt-12 text-center">
                        <p className="font-semibold mb-1">Error loading schema</p>
                        <p>{error}</p>
                    </div>
                )}

                {!loading && !error && config && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left: form */}
                        <div className="rounded-2xl bg-slate-900/40 border border-slate-800/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-base font-bold text-white">AAMVA Field Data</h2>
                                <span className="text-xs text-slate-400">
                                    {[...config.dl_fields, ...config.jurisdiction_fields].filter(f => f.required).length} required fields
                                </span>
                            </div>
                            <DynamicForm
                                config={config}
                                initialData={sampleData}
                                onResult={(r) => {
                                    setResult(r);
                                    // Scroll to output on mobile
                                    setTimeout(() => {
                                        document.getElementById("barcode-output")?.scrollIntoView({ behavior: "smooth" });
                                    }, 100);
                                }}
                            />
                        </div>

                        {/* Right: output */}
                        <div id="barcode-output" className="rounded-2xl bg-slate-900/40 border border-slate-800/50 p-6">
                            <h2 className="text-base font-bold text-white mb-6">Barcode Output</h2>
                            {result ? (
                                <BarcodePreview result={result} />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-64 text-slate-500 text-sm gap-3">
                                    <svg className="w-12 h-12 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                        <rect x="3" y="3" width="4" height="4" rx="0.5" />
                                        <rect x="17" y="3" width="4" height="4" rx="0.5" />
                                        <rect x="3" y="17" width="4" height="4" rx="0.5" />
                                    </svg>
                                    <p>Fill in the form and click<br /><span className="text-indigo-400">Compile PDF417 Barcode</span></p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

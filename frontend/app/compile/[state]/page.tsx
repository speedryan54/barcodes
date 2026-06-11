"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchStateSchema, fetchStateSample, StateConfig, CompileResult } from "@/lib/api";
import WIForm from "@/components/WIForm";
import TXForm from "@/components/TXForm";
import PAForm from "@/components/PAForm";
import GAForm from "@/components/GAForm";
import FLForm from "@/components/FLForm";
import ILForm from "@/components/ILForm";
import ALForm from "@/components/ALForm";
import MNForm from "@/components/MNForm";
import NCForm from "@/components/NCForm";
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
        setLoading(true); setError(null); setResult(null);
        Promise.all([fetchStateSchema(stateCode), fetchStateSample(stateCode)])
            .then(([cfg, sample]) => { setConfig(cfg); setSampleData(sample); })
            .catch((err) => setError(err.message || "Failed to load state schema"))
            .finally(() => setLoading(false));
    }, [stateCode]);

    const onResult = (r: CompileResult) => {
        setResult(r);
        setTimeout(() => {
            document.getElementById("barcode-output")?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    // States that have custom compact forms
    const hasCompactForm = (code: string) => ["WI", "TX", "PA", "GA", "FL", "IL", "AL", "MN", "NC"].includes(code);

    return (
        <main className="min-h-screen bg-slate-950 text-white">
            {/* Dark header */}
            <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
                    <button id="back-btn" onClick={() => router.push("/")}
                        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition mr-2">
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
                        <h1 className="text-lg font-bold text-white leading-none">{config?.state_name ?? stateCode}</h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {config ? `IIN ${config.iin} · AAMVA v${config.aamva_version} · Subfile ${config.jurisdiction_subfile}` : "Loading…"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {loading && (
                    <div className="flex items-center justify-center gap-3 text-slate-500 text-sm py-24">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Loading {stateCode} schema…
                    </div>
                )}

                {error && (
                    <div className="rounded-xl bg-red-50 border border-red-200 p-6 text-red-600 text-sm max-w-lg mx-auto mt-12 text-center">
                        <p className="font-semibold mb-1">Error</p><p>{error}</p>
                    </div>
                )}

                {!loading && !error && config && (
                    <div className="space-y-6">
                        {/* Form */}
                        {hasCompactForm(stateCode) ? (
                            stateCode === "TX" ? (
                                <TXForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "PA" ? (
                                <PAForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "GA" ? (
                                <GAForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "FL" ? (
                                <FLForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "IL" ? (
                                <ILForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "AL" ? (
                                <ALForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "MN" ? (
                                <MNForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : stateCode === "NC" ? (
                                <NCForm config={config} initialData={sampleData} onResult={onResult} />
                            ) : (
                                <WIForm config={config} initialData={sampleData} onResult={onResult} />
                            )
                        ) : (
                            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-sm">
                                <h2 className="text-base font-bold text-white mb-4">AAMVA Field Data</h2>
                                <DynamicForm config={config} initialData={sampleData} onResult={onResult} />
                            </div>
                        )}

                        {/* Barcode output */}
                        <div id="barcode-output">
                            {result ? (
                                <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 shadow-sm space-y-4">
                                    <h2 className="text-base font-bold text-white">Generated Barcode</h2>
                                    <BarcodePreview result={result} />
                                </div>
                            ) : (
                                <div className="rounded-xl bg-slate-900 border border-slate-800 p-8 text-center text-slate-400 text-sm">
                                    Fill in the form above and click <strong className="text-white">Create</strong> to generate the PDF417 barcode.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

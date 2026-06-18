"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
    fetchStateSchema, 
    fetchStateSample, 
    fetchDraft, 
    saveDraft, 
    fetchUserHistory, 
    downloadHistoryItem, 
    StateConfig, 
    CompileResult,
    UserHistoryItem 
} from "@/lib/api";
import { useAuth } from "@/components/AuthContext";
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
    const { user, loading: authLoading, refreshProfile } = useAuth();

    const [config, setConfig] = useState<StateConfig | null>(null);
    const [sampleData, setSampleData] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<CompileResult | null>(null);

    // Draft & History states
    const [savingDraft, setSavingDraft] = useState(false);
    const [draftMessage, setDraftMessage] = useState<string | null>(null);
    const [history, setHistory] = useState<UserHistoryItem[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const loadHistory = useCallback(async () => {
        if (!user) return;
        setLoadingHistory(true);
        try {
            const data = await fetchUserHistory();
            setHistory(data);
        } catch (e) {
            console.error("Failed to load history:", e);
        } finally {
            setLoadingHistory(false);
        }
    }, [user]);

    useEffect(() => {
        if (!stateCode) return;
        setLoading(true); setError(null); setResult(null);
        
        // Load schema, sample, and draft
        Promise.all([
            fetchStateSchema(stateCode),
            fetchStateSample(stateCode),
            fetchDraft(stateCode).catch(() => null)
        ])
            .then(([cfg, sample, draft]) => {
                setConfig(cfg);
                
                // 1. Check for unsaved pending compile inputs from sessionStorage
                const pendingStr = sessionStorage.getItem("pending_compile_data");
                if (pendingStr) {
                    try {
                        const pending = JSON.parse(pendingStr);
                        if (pending.state?.toUpperCase() === stateCode) {
                            setSampleData(pending.fields);
                            sessionStorage.removeItem("pending_compile_data");
                            return;
                        }
                    } catch (e) {
                        console.error("Error restoring pending data:", e);
                    }
                }
                
                // 2. Fallback to draft, then sample data
                if (draft) {
                    setSampleData(draft);
                } else {
                    setSampleData(sample);
                }
            })
            .catch((err) => setError(err.message || "Failed to load state schema"))
            .finally(() => setLoading(false));

        // Load compile history
        loadHistory();
    }, [stateCode, loadHistory]);

    const onResult = (r: CompileResult) => {
        setResult(r);
        refreshProfile(); // Refresh balance
        loadHistory(); // Reload history
        setTimeout(() => {
            document.getElementById("barcode-output")?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSaveDraft = async () => {
        setSavingDraft(true);
        setDraftMessage(null);
        try {
            const formEl = document.querySelector("form");
            if (!formEl) throw new Error("Form elements not found in the DOM");
            const inputs = formEl.querySelectorAll("input, select, textarea");
            const fields: Record<string, string> = {};
            inputs.forEach((el: any) => {
                const parts = el.id.split("-");
                const code = parts[parts.length - 1];
                if (code && (code.length === 3 || code.startsWith("_"))) {
                    fields[code] = el.value;
                }
            });
            await saveDraft(stateCode, fields);
            setDraftMessage("Draft saved successfully!");
            setTimeout(() => setDraftMessage(null), 3000);
        } catch (e: any) {
            setDraftMessage(e.message || "Failed to save draft");
        } finally {
            setSavingDraft(false);
        }
    };

    const handleDownloadHistory = async (id: number, type: "svg" | "png") => {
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
            alert(err.message || "Failed to download");
        }
    };

    // States that have custom compact forms
    const hasCompactForm = (code: string) => ["WI", "TX", "PA", "GA", "FL", "IL", "AL", "MN", "NC"].includes(code);

    return (
        <main className="min-h-screen bg-slate-950 text-white">
            {/* Dark header */}
            <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
                    <button id="back-btn" onClick={() => router.push("/states")}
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
                        {/* Draft operations */}
                        {user && (
                            <div className="flex justify-end gap-3 items-center bg-slate-900/40 border border-slate-800/80 px-4 py-2.5 rounded-xl">
                                <span className="text-xs text-slate-400">Save progress to revisit later:</span>
                                <button
                                    onClick={handleSaveDraft}
                                    disabled={savingDraft}
                                    className="px-4 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/25 text-xs font-semibold rounded-lg transition"
                                >
                                    {savingDraft ? "Saving Draft…" : "Save Draft"}
                                </button>
                                {draftMessage && (
                                    <span className="text-xs font-medium text-emerald-400 animate-pulse">{draftMessage}</span>
                                )}
                            </div>
                        )}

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

                        {/* Output and History layout grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            
                            {/* Barcode output */}
                            <div className="lg:col-span-2" id="barcode-output">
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

                            {/* Purchase History */}
                            {user && (
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm h-fit">
                                    <h2 className="text-base font-bold text-white mb-4 flex items-center justify-between">
                                        <span>Compiled History</span>
                                        <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full font-mono">
                                            Free Redownloads
                                        </span>
                                    </h2>
                                    {loadingHistory ? (
                                        <p className="text-xs text-slate-500 py-4 text-center">Loading history…</p>
                                    ) : history.length === 0 ? (
                                        <p className="text-xs text-slate-500 py-4 text-center">No purchases recorded yet.</p>
                                    ) : (
                                        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                                            {history.map((item) => (
                                                <div key={item.id} className="border border-slate-800/80 rounded-lg p-3 bg-slate-950/40 hover:bg-slate-950 transition flex justify-between items-center">
                                                    <div className="min-w-0 mr-2">
                                                        <p className="text-xs font-semibold text-indigo-400">State: {item.state_code}</p>
                                                        {item.name && (
                                                            <p className="text-xs font-medium text-slate-300 truncate" title={item.name}>{item.name}</p>
                                                        )}
                                                        <p className="text-[10px] text-slate-500 mt-0.5">
                                                            {new Date(item.created_at).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2 shrink-0">
                                                        <button
                                                            onClick={() => handleDownloadHistory(item.id, "svg")}
                                                            className="text-[10px] font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/50 hover:bg-indigo-900/30 px-2 py-1.5 rounded transition"
                                                        >
                                                            SVG
                                                        </button>
                                                        <button
                                                            onClick={() => handleDownloadHistory(item.id, "png")}
                                                            className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 hover:bg-emerald-900/30 px-2 py-1.5 rounded transition"
                                                        >
                                                            PNG
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

"use client";

import { useState } from "react";
import { StateConfig, CompileResult, compileBarcode } from "@/lib/api";

interface Props {
    config: StateConfig;
    initialData?: Record<string, string>;
    onResult: (result: CompileResult) => void;
}

type FLField = {
    id: string; name: string; type: string;
    required?: boolean; placeholder?: string; hint?: string;
    options?: { label: string; value: string }[];
    default?: string; min?: number; max?: number;
};

export default function FLForm({ config, initialData, onResult }: Props) {
    const fields: FLField[] = ((config as any).user_fields ?? []) as FLField[];

    const defaults: Record<string, string> = {};
    for (const f of fields) {
        defaults[f.id] = initialData?.[f.id] ?? f.default ?? "";
    }

    const [v, setV] = useState<Record<string, string>>(defaults);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [globalErr, setGlobalErr] = useState<string | null>(null);

    const set = (id: string, val: string) => {
        setV((prev) => ({ ...prev, [id]: val }));
        setErrors((prev) => { const n = { ...prev }; delete n[id]; return n; });
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        for (const f of fields) {
            if (f.required && !v[f.id]?.trim()) errs[f.id] = "Required";
        }
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setLoading(true); setGlobalErr(null);
        try {
            const result = await compileBarcode(config.state_code, v);
            onResult(result);
        } catch (err: unknown) {
            setGlobalErr(err instanceof Error ? err.message : String(err));
        } finally { setLoading(false); }
    };

    // ── Field renderers ────────────────────────────────────────────────────────
    const base = (id: string, extra = "") =>
        `w-full px-3 py-2 rounded border text-sm bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm ${errors[id] ? "border-red-500 focus:ring-red-500" : "border-slate-700 hover:border-slate-600 focus:border-blue-400"} ${extra}`;

    const lbl = (f: FLField) => (
        <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5 h-4">
            {f.name}
            {/* Show an info icon + calculator for auto-computed/derived fields */}
            {(f.id === "DAQ" || f.id === "DBB" || f.id === "DBD" || f.id === "DBA" || f.id === "DCF" || f.id === "DCK" || f.id === "ZFC") && (
                <svg className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="12" cy="12" r="10" strokeWidth="2" /><path d="M12 16v-4m0-4h.01" strokeWidth="2" strokeLinecap="round" />
                </svg>
            )}
            {(f.id === "DAQ" || f.name === "First name" || f.name === "Last name" || f.name === "Middle name" || f.id === "DBB" || f.id === "DBD" || f.id === "DBA" || f.id === "ZFC") && (
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            )}
        </label>
    );

    const txt = (f: FLField) => (
        <div className="flex flex-col">
            {lbl(f)}
            <input id={`fl-${f.id}`} type="text" value={v[f.id] ?? ""} placeholder={f.placeholder}
                onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}
            />
            {errors[f.id] && <p className="text-red-500 text-[10px] mt-0.5">{errors[f.id]}</p>}
        </div>
    );

    const heightNum = (f: FLField) => {
        const inches = parseInt(v[f.id] || "0") || 0;
        const cm = Math.round(inches * 2.54);
        return (
            <div className="flex flex-col">
                {lbl(f)}
                <div className="flex items-center">
                    <input id={`fl-${f.id}`} type="number" value={v[f.id] ?? ""} placeholder={f.placeholder}
                        min={f.min} max={f.max}
                        onChange={(e) => set(f.id, e.target.value)}
                        className={base(f.id, "w-[4.5rem] rounded-r-none border-r-0")}
                    />
                    <div className="h-[38px] px-2 bg-slate-800 border border-slate-700 border-l-0 rounded-r flex items-center justify-center text-xs text-slate-400 whitespace-nowrap min-w-[50px]">
                        {inches > 0 ? `≈ ${cm} cm` : "≈ 0 cm"}
                    </div>
                </div>
            </div>
        );
    };

    const weightNum = (f: FLField) => {
        const lbs = parseInt(v[f.id] || "0") || 0;
        const kg = Math.round(lbs * 0.453592);
        return (
            <div className="flex flex-col">
                {lbl(f)}
                <div className="flex items-center">
                    <input id={`fl-${f.id}`} type="number" value={v[f.id] ?? ""} placeholder={f.placeholder}
                        min={f.min} max={f.max}
                        onChange={(e) => set(f.id, e.target.value)}
                        className={base(f.id, "w-[4.5rem] rounded-r-none border-r-0")}
                    />
                    <div className="h-[38px] px-2 bg-slate-800 border border-slate-700 border-l-0 rounded-r flex items-center justify-center text-xs text-slate-400 whitespace-nowrap min-w-[50px]">
                        {lbs > 0 ? `≈ ${kg} kg` : "≈ 0 kg"}
                    </div>
                </div>
            </div>
        );
    };

    const sel = (f: FLField) => (
        <div className="flex flex-col">
            {lbl(f)}
            <select id={`fl-${f.id}`} value={v[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}>
                {(f.options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );

    const field = (f: FLField) => {
        if (!f) return null;
        if (f.type === "select") return sel(f);
        if (f.type === "height") return heightNum(f);
        if (f.id === "DAW") return weightNum(f);
        return txt(f);
    };

    const get = (id: string) => fields.find((f) => f.id === id);

    return (
        <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-xl max-w-[900px] mx-auto overflow-hidden">
            {/* Header matching the FL screenshot exactly */}
            <div className="text-center py-6 border-b border-slate-800 bg-slate-900">
                <h2 className="text-2xl font-serif text-white tracking-wide">Florida</h2>
                <p className="text-sm font-mono text-slate-400 mt-1">(Rev. 03/16/2017 & 05/01/2019 & 03/01/2020)</p>
            </div>

            <form onSubmit={onSubmit} className="p-6 space-y-5 bg-slate-800/50">
                {/* Row 1: DL Number | First name | Last name | Middle name */}
                <div className="grid grid-cols-[1fr_1.3fr_1.3fr_1.3fr] gap-4">
                    {field(get("DAQ")!)}
                    {field(get("DAC")!)}
                    {field(get("DCS")!)}
                    {field(get("DAD")!)}
                </div>

                {/* Row 2: Address | City | Zip code | DL Class | Sex | Donor */}
                <div className="grid grid-cols-[1.5fr_1.2fr_0.9fr_0.6fr_0.5fr_0.5fr] gap-4">
                    {field(get("DAG")!)}
                    {field(get("DAI")!)}
                    {field(get("DAK")!)}
                    {field(get("DCA")!)}
                    {field(get("DBC")!)}
                    {field(get("_donor")!)}
                </div>

                {/* Row 3: Birth date | Issue date | Expiry date | DD | ICN */}
                <div className="grid grid-cols-[1fr_1fr_1fr_1.8fr_1.3fr] gap-4">
                    {field(get("DBB")!)}
                    {field(get("DBD")!)}
                    {field(get("DBA")!)}
                    {field(get("DCF")!)}
                    {field(get("DCK")!)}
                </div>

                {/* Row 4: Restrictions | Endorsement | Height (in.) | Weight (lb.) | Revision date | Safe Driver */}
                <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_1.5fr_1.5fr] gap-4">
                    {field(get("DCB")!)}
                    {field(get("DCD")!)}
                    {field(get("DAU")!)}
                    {field(get("DAW")!)}
                    {field(get("DDB")!)}
                    {field(get("ZFC")!)}
                </div>

                {globalErr && (
                    <div className="rounded bg-red-900/40 border border-red-500/50 p-3 text-sm text-red-400">
                        {globalErr}
                    </div>
                )}

                {/* Create button area */}
                <div className="flex justify-center pt-6 pb-2">
                    <button type="submit" disabled={loading}
                        className="px-8 py-2.5 rounded bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50
                         text-white font-medium text-sm transition shadow-sm
                         flex items-center gap-2">
                        {loading ? "Creating..." : "Create"}
                    </button>
                </div>
            </form>
        </div>
    );
}

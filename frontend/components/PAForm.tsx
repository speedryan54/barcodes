"use client";

import { useState } from "react";
import { StateConfig, CompileResult, compileBarcode } from "@/lib/api";

interface Props {
    config: StateConfig;
    initialData?: Record<string, string>;
    onResult: (result: CompileResult) => void;
}

type PAField = {
    id: string; name: string; type: string;
    required?: boolean; placeholder?: string; hint?: string;
    options?: { label: string; value: string }[];
    default?: string; min?: number; max?: number;
};

export default function PAForm({ config, initialData, onResult }: Props) {
    const fields: PAField[] = ((config as any).user_fields ?? []) as PAField[];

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
        `w-full px-3 py-2 rounded border text-sm bg-slate-800/50 text-white placeholder-slate-500
     focus:outline-none focus:ring-2 focus:ring-blue-500 transition
     ${errors[id] ? "border-red-500/50 focus:ring-red-500" : "border-slate-700 focus:border-slate-600"} ${extra}`;

    const lbl = (f: PAField) => (
        <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
            <span>
                {f.name}
                {f.hint && <span className="text-slate-500 ml-1 font-normal">({f.hint})</span>}
            </span>
            {/* Computed indicator purely visual for PA matching the UI structure */}
            {f.id === "DCF" || f.id === "DCK" || f.id === "DAQ" || f.id === "DAC" || f.id === "DCS" || f.id === "DAD" || f.id === "DBB" || f.id === "DBD" || f.id === "DBA" ? (
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            ) : null}
        </label>
    );

    const txt = (f: PAField) => (
        <div>
            {lbl(f)}
            <input id={`pa-${f.id}`} type="text" value={v[f.id] ?? ""} placeholder={f.placeholder}
                onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}
            />
            {errors[f.id] && <p className="text-red-500 text-[10px] mt-0.5">{errors[f.id]}</p>}
        </div>
    );

    const heightNum = (f: PAField) => {
        const inches = parseInt(v[f.id] || "0") || 0;
        const cm = Math.round(inches * 2.54);
        return (
            <div>
                {lbl(f)}
                <div className="flex items-center gap-2">
                    <input id={`pa-${f.id}`} type="number" value={v[f.id] ?? ""} placeholder={f.placeholder}
                        min={f.min} max={f.max}
                        onChange={(e) => set(f.id, e.target.value)}
                        className={base(f.id, "max-w-[90px]")}
                    />
                    {inches > 0 && (
                        <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1.5 rounded border border-slate-700 whitespace-nowrap">
                            ≈ {cm} cm
                        </span>
                    )}
                </div>
            </div>
        );
    };

    const weightNum = (f: PAField) => {
        const lbs = parseInt(v[f.id] || "0") || 0;
        const kg = Math.round(lbs * 0.453592);
        return (
            <div>
                {lbl(f)}
                <div className="flex items-center gap-2">
                    <input id={`pa-${f.id}`} type="number" value={v[f.id] ?? ""} placeholder={f.placeholder}
                        min={f.min} max={f.max}
                        onChange={(e) => set(f.id, e.target.value)}
                        className={base(f.id, "max-w-[90px]")}
                    />
                    {lbs > 0 && (
                        <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1.5 rounded border border-slate-700 whitespace-nowrap">
                            ≈ {kg} kg
                        </span>
                    )}
                </div>
            </div>
        );
    };

    const sel = (f: PAField) => (
        <div>
            {lbl(f)}
            <select id={`pa-${f.id}`} value={v[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}>
                <option value="">— Select —</option>
                {(f.options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );

    const field = (f: PAField) => {
        if (!f) return null;
        if (f.type === "select") return sel(f);
        if (f.type === "height") return heightNum(f);
        if (f.id === "_weight") return weightNum(f);
        return txt(f);
    };

    const get = (id: string) => fields.find((f) => f.id === id);

    return (
        <form onSubmit={onSubmit} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5 text-left">
            {/* Row 1: DL Number | First name | Last name | Middle name */}
            <div className="grid grid-cols-[1.5fr_1.5fr_1.5fr_1.5fr] gap-4">
                {field(get("DAQ")!)}
                {field(get("DAC")!)}
                {field(get("DCS")!)}
                {field(get("DAD")!)}
            </div>

            {/* Row 2: Address | City | Zip code | DL Class | Sex | Donor */}
            <div className="grid grid-cols-[2fr_1.5fr_1fr_0.8fr_0.6fr_0.7fr] gap-4">
                {field(get("DAG")!)}
                {field(get("DAI")!)}
                {field(get("DAK")!)}
                {field(get("DCA")!)}
                {field(get("DBC")!)}
                {field(get("_donor")!)}
            </div>

            {/* Row 3: Birth date | Issue date | Expiry date | ICN */}
            <div className="grid grid-cols-[1.2fr_1.2fr_1.2fr_2fr] gap-4">
                {field(get("DBB")!)}
                {field(get("DBD")!)}
                {field(get("DBA")!)}
                {field(get("DCK")!)}
            </div>

            {/* Row 4: DD | Restrictions | Endorsement | Height (in.) */}
            <div className="grid grid-cols-[2fr_1.1fr_1.1fr_1fr] gap-4">
                {field(get("DCF")!)}
                {field(get("DCB")!)}
                {field(get("DCD")!)}
                {field(get("DAU")!)}
            </div>

            {/* Row 5: Weight (lb.) | Eye (ANSI D-20) | Is REAL ID | Dups */}
            <div className="grid grid-cols-[1fr_1.5fr_1.5fr_1.5fr] gap-4">
                {field(get("_weight")!)}
                {field(get("DAY")!)}
                {field(get("DDA")!)}
                {field(get("ZPB")!)}
            </div>

            {globalErr && (
                <div className="rounded bg-red-900/40 border border-red-500/50 p-3 text-xs text-red-300 whitespace-pre-line">
                    {globalErr}
                </div>
            )}

            {/* Create button */}
            <div className="flex justify-center pt-4">
                <button id="compile-btn" type="submit" disabled={loading}
                    className="px-10 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50
                     text-white font-bold text-sm tracking-wide transition shadow-lg shadow-blue-500/20
                     flex items-center gap-2">
                    {loading ? (
                        <>
                            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                            </svg>
                            Creating…
                        </>
                    ) : "Create"}
                </button>
            </div>
        </form>
    );
}

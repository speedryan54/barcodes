"use client";

import { useState } from "react";
import { StateConfig, CompileResult, compileBarcode } from "@/lib/api";

interface Props {
    config: StateConfig;
    initialData?: Record<string, string>;
    onResult: (result: CompileResult) => void;
}

type NCField = {
    id: string; name: string; type: string;
    required?: boolean; placeholder?: string;
    options?: { label: string; value: string }[];
    default?: string; min?: number; max?: number;
};

export default function NCForm({ config, initialData, onResult }: Props) {
    const fields: NCField[] = ((config as any).user_fields ?? []) as NCField[];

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

    // ── Styling helpers ────────────────────────────────────────────────────────
    const base = (id: string, extra = "") =>
        `w-full px-3 py-2 rounded-md border text-sm bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition shadow-inner ${errors[id] ? "border-red-500 focus:ring-red-500" : "border-slate-700 hover:border-slate-500"} ${extra}`;

    // Icons: ℹ️ for auto-generated fields, 🖩 for date/id fields
    const infoIcon = (
        <svg className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" strokeWidth="2" /><path d="M12 16v-4m0-4h.01" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
    const calcIcon = (
        <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
    );

    const autoGenIds = new Set(["DCF", "DCK"]);
    const dateIds = new Set(["DBB", "DBD", "DBA"]);

    const lbl = (f: NCField) => (
        <label htmlFor={`nc-${f.id}`} className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5 h-4">
            {f.name}
            {autoGenIds.has(f.id) && infoIcon}
            {(dateIds.has(f.id) || f.id === "DAQ") && calcIcon}
        </label>
    );

    const txt = (f: NCField) => (
        <div className="flex flex-col">
            {lbl(f)}
            <input id={`nc-${f.id}`} type="text" value={v[f.id] ?? ""} placeholder={f.placeholder}
                onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}
            />
            {errors[f.id] && <p className="text-red-500 text-[10px] mt-0.5">{errors[f.id]}</p>}
        </div>
    );

    const sel = (f: NCField) => (
        <div className="flex flex-col">
            {lbl(f)}
            <select id={`nc-${f.id}`} value={v[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)}
                className={base(f.id)}>
                {(f.options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            {errors[f.id] && <p className="text-red-500 text-[10px] mt-0.5">{errors[f.id]}</p>}
        </div>
    );

    const heightField = (f: NCField) => {
        const val = parseInt(v[f.id] || "0") || 0;
        const cm = val > 0 ? Math.round(val * 2.54) : 0;
        return (
            <div className="flex flex-col">
                {lbl(f)}
                <div className="flex items-center">
                    <input id={`nc-${f.id}`} type="number" value={v[f.id] ?? ""} placeholder="69"
                        min={f.min} max={f.max}
                        onChange={(e) => set(f.id, e.target.value)}
                        className={base(f.id, "w-[4.5rem] rounded-r-none border-r-0")}
                    />
                    <div className="h-[38px] px-2 bg-slate-700/50 border border-slate-700 border-l-0 rounded-r flex items-center justify-center text-xs text-slate-400 whitespace-nowrap min-w-[52px]">
                        {cm > 0 ? `≈ ${cm} cm` : "≈ 0 cm"}
                    </div>
                </div>
                {errors[f.id] && <p className="text-red-500 text-[10px] mt-0.5">{errors[f.id]}</p>}
            </div>
        );
    };

    const field = (f: NCField) => {
        if (!f) return null;
        if (f.type === "select") return sel(f);
        if (f.type === "height") return heightField(f);
        return txt(f);
    };

    const get = (id: string) => fields.find((f) => f.id === id);

    return (
        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-2xl max-w-[940px] mx-auto overflow-hidden">

            {/* ── Header ──────────────────────────────────────────────────────── */}
            <div className="text-center py-6 border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-900/80">
                <h2 className="text-2xl font-serif text-white tracking-wide">North Carolina</h2>
                <div className="flex items-center justify-center gap-2 mt-1">
                    <p className="text-sm font-mono text-slate-400">Rev. 10/24/2014 (0800)</p>
                    {/* Gold star — matches the UI screenshot */}
                    <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                </div>
            </div>

            <form onSubmit={onSubmit} className="p-6 space-y-5">

                {/* ── Row 1: DL Number | First name | Last name | Middle name ── */}
                <div className="grid grid-cols-[1fr_1.2fr_1.2fr_0.9fr] gap-4">
                    {field(get("DAQ")!)}
                    {field(get("DAC")!)}
                    {field(get("DCS")!)}
                    {field(get("DAD")!)}
                </div>

                {/* ── Row 2: Address | City | Zip | DL Class | Sex | Donor ──── */}
                <div className="grid grid-cols-[1.6fr_1.1fr_0.9fr_0.5fr_0.45fr_0.45fr] gap-4">
                    {field(get("DAG")!)}
                    {field(get("DAI")!)}
                    {field(get("DAK")!)}
                    {field(get("DCA")!)}
                    {field(get("DBC")!)}
                    {field(get("_donor")!)}
                </div>

                {/* ── Row 3: Birth date | Issue date | Expiry | ICN | DD ────── */}
                <div className="grid grid-cols-[1fr_1fr_1fr_1.8fr_1.4fr] gap-4">
                    {field(get("DBB")!)}
                    {field(get("DBD")!)}
                    {field(get("DBA")!)}
                    {field(get("DCK")!)}
                    {field(get("DCF")!)}
                </div>

                {/* ── Row 4: Restrictions | Endorsement | Height | Race | Eye | Hair ── */}
                <div className="grid grid-cols-[1fr_1fr_1.2fr_1.1fr_1.1fr_1.1fr] gap-4">
                    {field(get("DCB")!)}
                    {field(get("DCD")!)}
                    {field(get("DAU")!)}
                    {field(get("_race")!)}
                    {field(get("DAY")!)}
                    {field(get("DAZ")!)}
                </div>

                {/* ── Row 5: REAL ID | Card Type ────────────────────────── */}
                <div className="grid grid-cols-[1fr_1fr_2fr] gap-4 items-end">
                    {field(get("_compliance")!)}
                    {field(get("_dup")!)}
                    {/* spacer */}
                    <div className="flex items-center gap-2 pb-1">
                        <div className="h-px flex-1 bg-slate-800" />
                        <span className="text-[10px] font-mono text-slate-600 whitespace-nowrap">ZN subfile metadata</span>
                        <div className="h-px flex-1 bg-slate-800" />
                    </div>
                </div>

                {/* ── Global error ─────────────────────────────────────────── */}
                {globalErr && (
                    <div className="rounded border p-3 text-sm bg-red-900/30 border-red-800 text-red-400">
                        {globalErr}
                    </div>
                )}

                {/* ── Create button ────────────────────────────────────────── */}
                <div className="flex justify-center pt-5 pb-1 border-t border-slate-800">
                    <button
                        id="nc-create-btn"
                        type="submit"
                        disabled={loading}
                        className="px-8 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50
                                   text-white font-medium text-sm transition shadow-lg
                                   flex items-center gap-2"
                    >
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

            {/* ── Footer hint ─────────────────────────────────────────────── */}
            <div className="px-6 py-3 bg-slate-800/40 text-center border-t border-slate-800 mb-4 mx-6 rounded">
                <p className="text-xs font-mono text-slate-500">
                    ICN and DD are auto-generated if left blank · AAMVA v08 · IIN 636004 · ZN subfile · Card Type: Original = new card, Duplicate = replacement
                </p>
            </div>
        </div>
    );
}

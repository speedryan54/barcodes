"use client";

import { useState, useCallback } from "react";
import { StateConfig, FieldDef, compileBarcode, CompileResult } from "@/lib/api";
import FieldRenderer from "./FieldRenderer";

interface Props {
    config: StateConfig;
    initialData?: Record<string, string>;
    onResult: (result: CompileResult) => void;
}

function buildDefaults(config: StateConfig, initial?: Record<string, string>): Record<string, string> {
    const defaults: Record<string, string> = {};
    const allFields = [...config.dl_fields, ...config.jurisdiction_fields];
    for (const f of allFields) {
        defaults[f.id] = initial?.[f.id] ?? f.default ?? f.sample ?? "";
    }
    return defaults;
}

export default function DynamicForm({ config, initialData, onResult }: Props) {
    const [values, setValues] = useState<Record<string, string>>(() =>
        buildDefaults(config, initialData)
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [globalError, setGlobalError] = useState<string | null>(null);

    const onChange = useCallback((id: string, value: string) => {
        setValues((v) => ({ ...v, [id]: value }));
        setErrors((e) => { const n = { ...e }; delete n[id]; return n; });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setGlobalError(null);
        setErrors({});
        try {
            const result = await compileBarcode(config.state_code, values);
            onResult(result);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setGlobalError(msg);
        } finally {
            setLoading(false);
        }
    };

    const renderSection = (label: string, fields: FieldDef[]) => (
        <div className="mb-8">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4 pb-2 border-b border-slate-700/50">
                {label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {fields.map((f) => (
                    <div key={f.id} className={f.type === "height" ? "md:col-span-2" : ""}>
                        <FieldRenderer
                            field={f}
                            value={values[f.id] ?? ""}
                            onChange={onChange}
                            error={errors[f.id]}
                        />
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-2">
            {/* DL Fields grouped by logical category */}
            {renderSection("Driver License — Permissions & Dates",
                config.dl_fields.filter(f => ["DCA", "DCB", "DCD", "DBA", "DBD", "DDB"].includes(f.id))
            )}
            {renderSection("Identity",
                config.dl_fields.filter(f => ["DCS", "DAC", "DAD", "DBB", "DBC"].includes(f.id))
            )}
            {renderSection("Physical Description",
                config.dl_fields.filter(f => ["DAY", "DAU", "DAW", "DAZ", "DCL"].includes(f.id))
            )}
            {renderSection("Address",
                config.dl_fields.filter(f => ["DAG", "DAH", "DAI", "DAJ", "DAK"].includes(f.id))
            )}
            {renderSection("Document Identifiers & Flags",
                config.dl_fields.filter(f => !["DCA", "DCB", "DCD", "DBA", "DBD", "DDB", "DCS", "DAC", "DAD", "DBB", "DBC", "DAY", "DAU", "DAW", "DAZ", "DCL", "DAG", "DAH", "DAI", "DAJ", "DAK"].includes(f.id))
            )}

            {/* Jurisdiction subfile */}
            {config.jurisdiction_fields.length > 0 &&
                renderSection(`Jurisdiction — ${config.jurisdiction_subfile} Subfile (${config.state_name}-specific)`,
                    config.jurisdiction_fields
                )}

            {globalError && (
                <div className="rounded-lg bg-red-900/30 border border-red-700/50 p-4 text-sm text-red-300 whitespace-pre-line">
                    {globalError}
                </div>
            )}

            <button
                id="compile-btn"
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500
                   disabled:opacity-50 disabled:cursor-not-allowed
                   text-white font-semibold text-sm tracking-wide
                   transition-all duration-150 shadow-lg shadow-indigo-900/30
                   flex items-center justify-center gap-2"
            >
                {loading ? (
                    <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Compiling…
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a1 1 0 001-1V6a1 1 0 00-1-1H4a1 1 0 00-1 1v12a1 1 0 001 1z" />
                        </svg>
                        Compile PDF417 Barcode
                    </>
                )}
            </button>
        </form>
    );
}

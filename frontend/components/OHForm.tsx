"use client";

import React, { useState, useEffect } from "react";
import { StateConfig, compileBarcode } from "@/lib/api";

interface OHFormProps {
    config: StateConfig;
    initialData: Record<string, string>;
    onResult: (data: Record<string, string>) => void;
}

export default function OHForm({ config, initialData, onResult }: OHFormProps) {
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [globalErr, setGlobalErr] = useState<string | null>(null);

    useEffect(() => {
        if (initialData && Object.keys(initialData).length > 0) {
            setFormData(initialData);
        } else {
            const defaults: Record<string, string> = {};
            (config.user_fields || []).forEach((f: any) => {
                if (f.default !== undefined) defaults[f.id] = f.default;
            });
            setFormData(defaults);
        }
    }, [initialData, config]);

    const handleChange = (id: string, value: string) => {
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setGlobalErr(null);
        try {
            const result = await compileBarcode(config.state_code, formData);
            onResult(result as any);
        } catch (err: unknown) {
            setGlobalErr(err instanceof Error ? err.message : String(err));
        } finally {
            setLoading(false);
        }
    };

    const getField = (id: string) => (config.user_fields || []).find((f: any) => f.id === id);

    const lbl = (id: string) => {
        const f = getField(id);
        if (!f) return id;
        return (
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                {f.label || f.name || id}
            </label>
        );
    };

    const inputClasses = "w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors";

    const renderInput = (id: string, placeholder = "") => {
        const f = getField(id);
        const val = formData[id] || "";

        if (f?.type === "select") {
            return (
                <select
                    className={inputClasses}
                    value={val}
                    onChange={(e) => handleChange(id, e.target.value)}
                >
                    {f.options?.map((opt: any) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            );
        }

        return (
            <input
                type="text"
                className={inputClasses}
                value={val}
                onChange={(e) => handleChange(id, e.target.value)}
                placeholder={placeholder || f?.label || f?.name || ""}
                maxLength={f?.max_length}
            />
        );
    };

    // Derived kg calculation purely for visual display mimicking the screenshot
    const weightLb = parseInt(formData["DAW"] || "0", 10);
    const weightKg = isNaN(weightLb) ? 0 : Math.round(weightLb * 0.453592);

    // Derived cm calculation purely for visual display mimicking the screenshot
    const heightIn = parseInt(formData["DAU"] || "0", 10);
    const heightCm = isNaN(heightIn) ? 0 : Math.round(heightIn * 2.54);

    return (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            {/* Subtle background glow */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-5">

                {/* Row 1 */}
                <div className="col-span-1">
                    {lbl("DAQ")}
                    {renderInput("DAQ")}
                </div>
                <div className="col-span-1">
                    {lbl("DAC")}
                    {renderInput("DAC")}
                </div>
                <div className="col-span-1">
                    {lbl("DCS")}
                    {renderInput("DCS")}
                </div>
                <div className="col-span-1">
                    {lbl("DAD")}
                    {renderInput("DAD")}
                </div>

                {/* Row 2 */}
                <div className="col-span-1">
                    {lbl("DAG")}
                    {renderInput("DAG")}
                </div>
                <div className="col-span-1">
                    {lbl("DAI")}
                    {renderInput("DAI")}
                </div>
                <div className="col-span-1">
                    {lbl("DAK")}
                    {renderInput("DAK")}
                </div>
                <div className="col-span-1 grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                        {lbl("DCA")}
                        {renderInput("DCA")}
                    </div>
                    <div className="col-span-1">
                        {lbl("DBC")}
                        {renderInput("DBC")}
                    </div>
                    <div className="col-span-1">
                        {lbl("_donor")}
                        {renderInput("_donor")}
                    </div>
                </div>

                {/* Row 3 */}
                <div className="col-span-1">
                    {lbl("DBB")}
                    {renderInput("DBB", "MMDDYYYY")}
                </div>
                <div className="col-span-1">
                    {lbl("DBD")}
                    {renderInput("DBD", "MMDDYYYY")}
                </div>
                <div className="col-span-1">
                    {lbl("DBA")}
                    {renderInput("DBA", "MMDDYYYY")}
                </div>
                <div className="col-span-1 grid grid-cols-2 gap-3">
                    <div className="col-span-1">
                        {lbl("DCK")}
                        {renderInput("DCK")}
                    </div>
                    <div className="col-span-1">
                        {lbl("DCF")}
                        {renderInput("DCF")}
                    </div>
                </div>

                {/* Row 4 */}
                <div className="col-span-1">
                    {lbl("DCB")}
                    {renderInput("DCB")}
                </div>
                <div className="col-span-1">
                    {lbl("DCD")}
                    {renderInput("DCD")}
                </div>
                <div className="col-span-1">
                    {lbl("DAU")}
                    <div className="flex items-center space-x-2">
                        <div className="flex-1">
                            {renderInput("DAU")}
                        </div>
                        <div className="text-xs text-slate-400 bg-slate-800 px-2 py-2 rounded-md border border-slate-700">
                            ≈ {heightCm} cm
                        </div>
                    </div>
                </div>
                <div className="col-span-1">
                    {lbl("DAW")}
                    <div className="flex items-center space-x-2">
                        <div className="flex-1">
                            {renderInput("DAW")}
                        </div>
                        <div className="text-xs text-slate-400 bg-slate-800 px-2 py-2 rounded-md border border-slate-700 whitespace-nowrap">
                            ≈ {weightKg} kg
                        </div>
                    </div>
                </div>

                {/* Row 5 */}
                <div className="col-span-1">
                    {lbl("DAY")}
                    {renderInput("DAY")}
                </div>
                <div className="col-span-1">
                    {lbl("DAZ")}
                    {renderInput("DAZ")}
                </div>
                <div className="col-span-1">
                    {lbl("DCU")}
                    {renderInput("DCU")}
                </div>
                <div className="col-span-1">
                    {lbl("DCI")}
                    {renderInput("DCI")}
                </div>
            </div>

            {globalErr && (
                <div className="rounded bg-red-900/40 border border-red-500/50 p-3 text-xs text-red-300 mt-4 mb-2 whitespace-pre-line max-w-2xl mx-auto">
                    {globalErr}
                </div>
            )}

            <div className="mt-8 flex justify-center border-t border-slate-800 pt-6">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-2.5 px-8 rounded-lg shadow-lg shadow-blue-500/20 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all active:scale-95 flex items-center gap-2"
                >
                    {loading ? "Creating..." : "Create"}
                </button>
            </div>
        </form>
    );
}

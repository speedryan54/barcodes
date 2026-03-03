"use client";

import { StateInfo } from "@/lib/api";

interface Props {
    states: StateInfo[];
    onSelect: (code: string) => void;
}

const US_REGIONS: Record<string, string[]> = {
    Northeast: ["CT", "ME", "MA", "NH", "NJ", "NY", "PA", "RI", "VT"],
    Midwest: ["IL", "IN", "IA", "KS", "MI", "MN", "MO", "NE", "ND", "OH", "SD", "WI"],
    South: ["AL", "AR", "DE", "FL", "GA", "KY", "LA", "MD", "MS", "NC", "OK", "SC", "TN", "TX", "VA", "WV"],
    West: ["AK", "AZ", "CA", "CO", "HI", "ID", "MT", "NV", "NM", "OR", "UT", "WA", "WY"],
    Territories: ["DC"],
};

export default function StateSelector({ states, onSelect }: Props) {
    const supportedCodes = new Set(states.map((s) => s.code));

    return (
        <div className="w-full">
            {Object.entries(US_REGIONS).map(([region, codes]) => {
                const regionStates = codes.filter((c) => supportedCodes.has(c));
                if (regionStates.length === 0) return null;
                return (
                    <div key={region} className="mb-6">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
                            {region}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {regionStates.map((code) => {
                                const info = states.find((s) => s.code === code)!;
                                return (
                                    <button
                                        key={code}
                                        id={`state-btn-${code}`}
                                        onClick={() => onSelect(code)}
                                        title={info.name}
                                        className="group flex flex-col items-center justify-center w-16 h-16 rounded-xl
                               bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500
                               hover:bg-indigo-900/30 transition-all duration-150 cursor-pointer"
                                    >
                                        <span className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                                            {code}
                                        </span>
                                        <span className="text-[9px] text-slate-400 group-hover:text-indigo-400 leading-tight text-center px-1">
                                            {info.name.split(" ").slice(0, 2).join(" ")}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {/* States not in our region map (fallback) */}
            {(() => {
                const allRegionCodes = Object.values(US_REGIONS).flat();
                const extra = states.filter((s) => !allRegionCodes.includes(s.code));
                if (extra.length === 0) return null;
                return (
                    <div className="mb-6">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
                            Other
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {extra.map((info) => (
                                <button
                                    key={info.code}
                                    id={`state-btn-${info.code}`}
                                    onClick={() => onSelect(info.code)}
                                    title={info.name}
                                    className="group flex flex-col items-center justify-center w-16 h-16 rounded-xl
                             bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500
                             hover:bg-indigo-900/30 transition-all duration-150 cursor-pointer"
                                >
                                    <span className="text-base font-bold text-white group-hover:text-indigo-300">
                                        {info.code}
                                    </span>
                                    <span className="text-[9px] text-slate-400 group-hover:text-indigo-400 leading-tight text-center px-1">
                                        {info.name.split(" ").slice(0, 2).join(" ")}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
